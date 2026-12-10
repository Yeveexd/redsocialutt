import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import {
  AuthenticatedUser,
  extractBearerToken,
  JwtPayload,
} from "./authenticated-user.js";
import { isTokenRevoked } from "./token-revocation.js";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = extractBearerToken(request.headers?.authorization);

    if (!token) {
      throw new UnauthorizedException("Token de acceso requerido");
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

      if (!payload?.sub) {
        throw new UnauthorizedException("Token inválido");
      }

      if (isTokenRevoked(payload.jti)) {
        throw new UnauthorizedException("Token revocado");
      }

      const user: AuthenticatedUser = {
        id: payload.sub,
        email: payload.email,
        rolId: payload.rol_id ?? payload.rol,
        jti: payload.jti,
        exp: payload.exp,
      };

      request.user = user;
      return true;
    } catch {
      throw new UnauthorizedException("Token inválido o expirado");
    }
  }
}