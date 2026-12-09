import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { CompareHash } from "../common/utils/bcrypt/hash.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { Login } from "./dto/user.dto.js";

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
    if (!/^[^\s@]+@(uttcampus\.edu\.mx|utt\.edu\.mx)$/.test(email)) {
      throw new BadRequestException(
        "Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx",
      );
    }

    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: email },
    });

    if (!user) {
      throw new UnauthorizedException(
        "No existe una cuenta registrada con este correo",
      );
    }

    if (!(await CompareHash(login.password_hash, user.password_hash))) {
      throw new UnauthorizedException("La contraseña es incorrecta");
    }

    if (user.estado !== "activo") {
      throw new ForbiddenException(
        "Tu cuenta está suspendida o desactivada. Contacta a un administrador",
      );
    }

    await this.prisma.uSUARIOS.update({
      where: { id: user.id },
      data: { ultimo_acceso: new Date() },
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.correo_institucional,
      rol_id: user.rol_id,
    });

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
