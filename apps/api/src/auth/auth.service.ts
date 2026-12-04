import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async loginWithMicrosoft(ms: { email: string; oid: string; name: string }) {
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: ms.email },
    });
    if (!user) throw new UnauthorizedException("Usuario no registrado");
    if (user.estado !== "activo")
      throw new ForbiddenException("Cuenta suspendida o vetada");

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.correo_institucional,
      rol: user.rol_id,
    });
    return {
      accessToken,
      user: { id: user.id, email: user.correo_institucional },
    };
  }

  async verifyAccessToken(authorization: string | undefined) {
    const [scheme, token, ...extra] = authorization?.trim().split(/\s+/) ?? [];
    if (scheme !== "Bearer" || !token || extra.length > 0) {
      throw new UnauthorizedException("Se requiere un token Bearer válido");
    }

    let payload: { sub?: unknown };
    try {
      payload = await this.jwt.verifyAsync<{ sub?: unknown }>(token);
    } catch {
      throw new UnauthorizedException("El token es inválido o expiró");
    }

    if (typeof payload.sub !== "string" || !payload.sub) {
      throw new UnauthorizedException("El token no contiene un usuario válido");
    }

    const user = await this.prisma.uSUARIOS.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        correo_institucional: true,
        nombre: true,
        apellidos: true,
        rol_id: true,
        estado: true,
      },
    });

    if (!user || user.estado !== "activo") {
      throw new UnauthorizedException("La cuenta no está activa");
    }

    return {
      valid: true,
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
