import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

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
    if (!user) throw new UnauthorizedException('Usuario no registrado');
    if (user.estado !== 'activo') throw new ForbiddenException('Cuenta suspendida o vetada');

    const accessToken = await this.jwt.signAsync(
      {
        sub: user.id,
        email: user.correo_institucional,
        rol: user.rol_id,
      },
      { jwtid: randomUUID() },
    );
    return { accessToken, user: { id: user.id, email: user.correo_institucional } };
  }
}
