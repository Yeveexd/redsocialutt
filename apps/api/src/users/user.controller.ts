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
import { LoginThrottleGuard } from "../auth/login-throttle.guard.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import {
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from "./dto/password-recovery.dto.js";
import { EmailVerificationService } from "./email-verification.service.js";
import { Create, Login } from "./dto/user.dto.js";
import { PasswordRecoveryService } from "./password-recovery.service.js";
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
    private readonly passwordRecovery: PasswordRecoveryService,
    private readonly emailVerification: EmailVerificationService,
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

      const creado = await this.prisma.uSUARIOS.create({
        data: {
          nombre,
          apellidos,
          correo_institucional: correo,
          password_hash: passwordHash,
          rol_id: 1,
          estado: "activo",
          correo_verificado: false,
        },
        select: PUBLIC_USER_FIELDS,
      });

      // Mandar el código de verificación; la sesión se da hasta verificarlo
      await this.emailVerification.enviar(creado.id, correo);
      return { ...creado, verificacion_pendiente: true };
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

  /** Verifica el código del registro y, si es correcto, inicia sesión. */
  @Post("verificar")
  @UseGuards(LoginThrottleGuard)
  async verificar(@Body() body: VerifyEmailDto) {
    const userId = await this.emailVerification.verificar(
      body.correo_institucional,
      body.codigo,
    );
    return this.userService.emitirSesion(userId);
  }

  @Post("verificar/reenviar")
  @UseGuards(LoginThrottleGuard)
  reenviarVerificacion(@Body() body: ForgotPasswordDto) {
    return this.emailVerification.reenviar(body.correo_institucional);
  }

  @Post("password/forgot")
  @UseGuards(LoginThrottleGuard)
  forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.passwordRecovery.solicitar(body.correo_institucional);
  }

  @Post("password/reset")
  @UseGuards(LoginThrottleGuard)
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.passwordRecovery.restablecer(body);
  }
}
