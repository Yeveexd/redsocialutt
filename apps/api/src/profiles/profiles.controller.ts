import {
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateProfileDto, UpdateProfileDto } from "./dto/profile.dto.js";

@Controller("profiles")
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(":userId")
  async findOne(@Param("userId", ParseUUIDPipe) userId: string) {
    const perfil = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: userId },
      include: {
        USUARIOS: {
          select: {
            nombre: true,
            apellidos: true,
            correo_institucional: true,
            rol_id: true,
          },
        },
        CARRERAS: true,
      },
    });

    if (!perfil) {
      throw new NotFoundException("Perfil no encontrado");
    }

    return {
      ...perfil,
      nombre: perfil.USUARIOS.nombre,
      apellidos: perfil.USUARIOS.apellidos,
      correo_institucional: perfil.USUARIOS.correo_institucional,
      rol_id: perfil.USUARIOS.rol_id,
    };
  }

  @Post()
  async create(
    @Body() body: CreateProfileDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const usuario = await this.prisma.uSUARIOS.findUnique({
      where: { id: user.id },
      select: { id: true },
    });

    if (!usuario) {
      throw new NotFoundException("El usuario no existe");
    }

    const existe = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: user.id },
      select: { id: true },
    });

    if (existe) {
      throw new ConflictException("El usuario ya tiene un perfil");
    }

    return this.prisma.pERFILES.create({
      data: {
        usuario_id: user.id,
        matricula: body.matricula.trim(),
        carrera_id: body.carrera_id,
        cuatrimestre: body.cuatrimestre,
        biografia: body.biografia?.trim() || undefined,
        avatar_url: body.avatar_url,
        color_fondo_perfil: body.color_fondo_perfil,
        perfil_privado: body.perfil_privado ?? false,
      },
      include: {
        CARRERAS: true,
      },
    });
  }

  @Put(":userId")
  async update(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Body() body: UpdateProfileDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (userId !== user.id) {
      throw new ForbiddenException("No puedes editar el perfil de otro usuario");
    }

    const perfil = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: userId },
      select: { id: true },
    });

    if (!perfil) {
      throw new NotFoundException("Perfil no encontrado");
    }

    return this.prisma.pERFILES.update({
      where: { usuario_id: userId },
      data: {
        matricula: body.matricula,
        carrera_id: body.carrera_id,
        cuatrimestre: body.cuatrimestre,
        biografia: body.biografia,
        avatar_url: body.avatar_url,
        color_fondo_perfil: body.color_fondo_perfil,
        perfil_privado: body.perfil_privado,
      },
      include: {
        CARRERAS: true,
      },
    });
  }
}
