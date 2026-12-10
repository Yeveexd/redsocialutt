import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  InternalServerErrorException,
  NotFoundException,
  Post,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { hashPassword } from "../common/utils/bcrypt/hash.util.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { Create, Login } from "./dto/user.dto.js";
import { UserService } from "./user.service.js";

@Controller("user")
export class UserController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
  ) {}

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: AuthenticatedUser) {
    const dbUser = await this.prisma.uSUARIOS.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        nombre: true,
        apellidos: true,
        correo_institucional: true,
        estado: true,
        rol_id: true,
        ROLES: { select: { nombre: true } },
      },
    });

    if (!dbUser) {
      throw new NotFoundException("Usuario no encontrado");
    }

    return {
      id: dbUser.id,
      nombre: dbUser.nombre,
      apellidos: dbUser.apellidos,
      correo_institucional: dbUser.correo_institucional,
      estado: dbUser.estado,
      rol_id: dbUser.rol_id,
      rol: dbUser.ROLES.nombre,
    };
  }

  @Get()
  findAll() {
    return this.prisma.uSUARIOS.findMany();
  }

  @Post()
  async Create(@Body() user: Create) {
    try {
      if (
        !user.nombre?.trim() ||
        !user.correo_institucional?.trim() ||
        !user.password_hash?.trim()
      ) {
        throw new BadRequestException("Todos los campos son obligatorios");
      }

      const passwordHash = await hashPassword(user.password_hash);

      return await this.prisma.uSUARIOS.create({
        data: {
          ...user,
          password_hash: passwordHash,
          rol_id: 1,
          estado: "activo",
        },
      });
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException("Error al crear el usuario");
    }
  }

  @Post("login")
  async login(@Body() login: Login) {
    return this.userService.login(login);
  }
}
