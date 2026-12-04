import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../prisma/prisma.service.js";
import { AuthenticatedUser } from "./authenticated-user.js";
import { ROLES_KEY } from "./roles.decorator.js";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser | undefined;

    if (!user?.id) {
      throw new ForbiddenException("Usuario no autenticado");
    }

    const dbUser = await this.prisma.uSUARIOS.findUnique({
      where: { id: user.id },
      select: {
        estado: true,
        ROLES: { select: { nombre: true } },
      },
    });

    if (!dbUser || dbUser.estado !== "activo") {
      throw new ForbiddenException("Cuenta inactiva o inexistente");
    }

    user.rol = dbUser.ROLES.nombre;

    if (!requiredRoles.includes(user.rol)) {
      throw new ForbiddenException(
        `Se requiere uno de estos roles: ${requiredRoles.join(", ")}`,
      );
    }

    return true;
  }
}