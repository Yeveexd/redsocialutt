import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { randomUUID } from "node:crypto";
import { CompareHash } from "../common/utils/bcrypt/hash.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { Login } from "./dto/user.dto.js";

const DUMMY_PASSWORD_HASH =
  "$2b$10$faA5yXtP72VQUX4PZExVpOQkWIgOBWwFuqjNSCPl1fZ9CkL/LQvWC";

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(login: Login) {
    if (!login?.correo_institucional?.trim() || !login?.password_hash?.trim()) {
      throw new BadRequestException("Correo y contraseña son obligatorios");
    }

    const email = login.correo_institucional.trim().toLowerCase();
    if (
      !/^(?:[0-9]{8,10}@uttcampus\.edu\.mx|[a-zA-Z0-9._%+-]+@utt\.edu\.mx)$/.test(
        email,
      )
    ) {
      throw new BadRequestException(
        "Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx",
      );
    }

    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: email },
    });

    const passwordMatches = await CompareHash(
      login.password_hash,
      user?.password_hash ?? DUMMY_PASSWORD_HASH,
    ).catch(() => false);

    if (!user || !passwordMatches) {
      throw new UnauthorizedException("Credenciales incorrectas");
    }

    if (user.estado !== "activo") {
      throw new ForbiddenException(
        "Tu cuenta está suspendida o desactivada. Contacta a un administrador",
      );
    }

    if (!user.correo_verificado) {
      throw new ForbiddenException({
        statusCode: 403,
        error: "CORREO_NO_VERIFICADO",
        message: "Debes verificar tu correo antes de iniciar sesión",
      });
    }

    return this.emitirSesion(user.id);
  }

  /** Crea el token de sesión de un usuario ya autenticado/verificado. */
  async emitirSesion(userId: string) {
    const user = await this.prisma.uSUARIOS.update({
      where: { id: userId },
      data: { ultimo_acceso: new Date() },
    });

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.correo_institucional,
        rol_id: user.rol_id,
      },
      { jwtid: randomUUID() },
    );

    return {
      access_token: accessToken,
      token_type: "Bearer",
      user: {
        id: user.id,
        correo_institucional: user.correo_institucional,
        nombre: user.nombre,
        apellidos: user.apellidos,
        rol_id: user.rol_id,
      },
    };
  }
}
