import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  InternalServerErrorException,
  Post,
  UseGuards,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { hashPassword } from "../common/utils/bcrypt/hash.util.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { LoginThrottleGuard } from "../auth/login-throttle.guard.js";
import { Create, Login } from "./dto/user.dto.js";
import { UserService } from "./user.service.js";

const PUBLIC_USER_FIELDS = {
  id: true,
  correo_institucional: true,
  nombre: true,
  apellidos: true,
  rol_id: true,
  estado: true,
  creado_en: true,
  ultimo_acceso: true,
} as const;

@Controller("user")
export class UserController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.prisma.uSUARIOS.findMany({ select: PUBLIC_USER_FIELDS });
  }

  @Post()
  async Create(@Body() user: Create) {
    const nombre = user.nombre?.trim();
    const apellidos = user.apellidos?.trim();
    const correo = user.correo_institucional?.trim().toLowerCase();

    if (!nombre || !apellidos || !correo || !user.password_hash?.trim()) {
      throw new BadRequestException("Todos los campos son obligatorios");
    }

    try {
      const existente = await this.prisma.uSUARIOS.findUnique({
        where: { correo_institucional: correo },
        select: { id: true },
      });

      if (existente) {
        throw new ConflictException("Ya existe una cuenta con este correo");
      }

      const passwordHash = await hashPassword(user.password_hash);

      return await this.prisma.uSUARIOS.create({
        data: {
          nombre,
          apellidos,
          correo_institucional: correo,
          password_hash: passwordHash,
          rol_id: 1,
          estado: "activo",
        },
        select: PUBLIC_USER_FIELDS,
      });
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "P2002"
      ) {
        throw new ConflictException("Ya existe una cuenta con este correo");
      }

      throw new InternalServerErrorException("Error al crear el usuario");
    }
  }

  @Post("login")
  @UseGuards(LoginThrottleGuard)
  async login(@Body() login: Login) {
    return this.userService.login(login);
  }
}
