import { BadRequestException, Injectable } from "@nestjs/common";
import { randomInt } from "node:crypto";
import {
  CompareHash,
  hashPassword,
} from "../common/utils/bcrypt/hash.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { ResetPasswordDto } from "./dto/password-recovery.dto.js";
import { MailService } from "./mail.service.js";

const CODIGO_VIGENCIA_MS = 15 * 60_000;
const MAX_INTENTOS = 5;
const MENSAJE_GENERICO =
  "Si el correo está registrado, recibirás un código de recuperación.";
const MENSAJE_INVALIDO = "Código inválido o expirado";

@Injectable()
export class PasswordRecoveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async solicitar(correo: string) {
    const email = correo.trim().toLowerCase();
    const codigo = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const codigoHash = await hashPassword(codigo);

    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: email },
      select: { id: true, correo_institucional: true },
    });

    if (user) {
      await this.prisma.vERIFICACIONES_EMAIL.updateMany({
        where: { usuario_id: user.id, verificado: false, proposito: "recuperacion" },
        data: { verificado: true },
      });

      await this.prisma.vERIFICACIONES_EMAIL.create({
        data: {
          usuario_id: user.id,
          proposito: "recuperacion",
          codigo_hash: codigoHash,
          expiracion: new Date(Date.now() + CODIGO_VIGENCIA_MS),
        },
      });

      await this.mail.enviarCodigo(user.correo_institucional, codigo);
    }

    return { message: MENSAJE_GENERICO };
  }

  async restablecer(dto: ResetPasswordDto) {
    const email = dto.correo_institucional.trim().toLowerCase();
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: email },
      select: { id: true },
    });

    if (!user) {
      throw new BadRequestException(MENSAJE_INVALIDO);
    }

    const registro = await this.prisma.vERIFICACIONES_EMAIL.findFirst({
      where: { usuario_id: user.id, verificado: false, proposito: "recuperacion" },
      orderBy: { creado_en: "desc" },
    });

    if (
      !registro ||
      registro.expiracion < new Date() ||
      registro.intentos >= MAX_INTENTOS
    ) {
      throw new BadRequestException(MENSAJE_INVALIDO);
    }

    const coincide = await CompareHash(dto.codigo, registro.codigo_hash).catch(
      () => false,
    );

    if (!coincide) {
      await this.prisma.vERIFICACIONES_EMAIL.update({
        where: { id: registro.id },
        data: { intentos: { increment: 1 } },
      });

      throw new BadRequestException(MENSAJE_INVALIDO);
    }

    const passwordHash = await hashPassword(dto.password_nueva);

    await this.prisma.$transaction([
      this.prisma.uSUARIOS.update({
        where: { id: user.id },
        data: { password_hash: passwordHash },
      }),
      this.prisma.vERIFICACIONES_EMAIL.update({
        where: { id: registro.id },
        data: { verificado: true },
      }),
    ]);

    return { message: "Contraseña actualizada. Inicia sesión." };
  }
}
