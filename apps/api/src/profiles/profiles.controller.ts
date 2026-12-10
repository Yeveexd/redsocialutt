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

/** Datos del usuario que se pueden mostrar (nunca password_hash ni estado). */
const USUARIO_PUBLICO = {
  select: {
    id: true,
    nombre: true,
    apellidos: true,
    correo_institucional: true,
    rol_id: true,
  },
} as const;

@Controller("profiles")
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(":userId")
  async findOne(@Param("userId", ParseUUIDPipe) userId: string) {
    const perfil = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: userId },
      include: {
        USUARIOS: USUARIO_PUBLICO,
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
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: CreateProfileDto,
  ) {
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
        avatar_url: body.avatar_url?.trim() || undefined,
        color_fondo_perfil: body.color_fondo_perfil,
        perfil_privado: body.perfil_privado ?? false,
      },
      include: {
        USUARIOS: USUARIO_PUBLICO,
        CARRERAS: true,
      },
    });
  }

  @Put(":userId")
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param("userId", ParseUUIDPipe) userId: string,
    @Body() body: UpdateProfileDto,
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

    const data: Record<string, unknown> = {};
    if (body.matricula !== undefined) data.matricula = body.matricula.trim();
    if (body.carrera_id !== undefined) data.carrera_id = Number(body.carrera_id);
    if (body.cuatrimestre !== undefined) data.cuatrimestre = Number(body.cuatrimestre);
    if (body.biografia !== undefined) data.biografia = body.biografia.trim() || null;
    if (body.avatar_url !== undefined) data.avatar_url = body.avatar_url.trim() || null;
    if (body.color_fondo_perfil !== undefined) data.color_fondo_perfil = body.color_fondo_perfil;
    if (body.perfil_privado !== undefined) data.perfil_privado = body.perfil_privado === true;

    return this.prisma.pERFILES.update({
      where: { usuario_id: userId },
      data,
      include: {
        CARRERAS: true,
      },
    });
  }
}
