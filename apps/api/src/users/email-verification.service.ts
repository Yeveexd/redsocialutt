import { BadRequestException, Injectable } from "@nestjs/common";
import { randomInt } from "node:crypto";
import { CompareHash, hashPassword } from "../common/utils/bcrypt/hash.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { MailService } from "./mail.service.js";

const CODIGO_VIGENCIA_MS = 15 * 60_000;
const MAX_INTENTOS = 5;
const REENVIO_MIN_MS = 60_000;
const MENSAJE_INVALIDO = "Código inválido o expirado";

/** Código de 6 dígitos que se manda al correo al registrarse. */
@Injectable()
export class EmailVerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  /** Genera un código nuevo (invalida los anteriores) y lo manda por correo. */
  async enviar(usuarioId: string, correo: string) {
    const codigo = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const codigoHash = await hashPassword(codigo);

    await this.prisma.$transaction([
      this.prisma.vERIFICACIONES_EMAIL.updateMany({
        where: { usuario_id: usuarioId, verificado: false, proposito: "verificacion" },
        data: { verificado: true },
      }),
      this.prisma.vERIFICACIONES_EMAIL.create({
        data: {
          usuario_id: usuarioId,
          proposito: "verificacion",
          codigo_hash: codigoHash,
          expiracion: new Date(Date.now() + CODIGO_VIGENCIA_MS),
        },
      }),
    ]);

    await this.mail.enviarCodigo(correo, codigo, "verificacion");
  }

  /** Reenvía el código; respuesta genérica para no revelar qué correos existen. */
  async reenviar(correo: string) {
    const email = correo.trim().toLowerCase();
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: email },
      select: { id: true, correo_verificado: true },
    });

    if (user && !user.correo_verificado) {
      const ultimo = await this.prisma.vERIFICACIONES_EMAIL.findFirst({
        where: { usuario_id: user.id, proposito: "verificacion" },
        orderBy: { creado_en: "desc" },
        select: { creado_en: true },
      });
      if (ultimo && Date.now() - ultimo.creado_en.getTime() < REENVIO_MIN_MS) {
        throw new BadRequestException("Espera un minuto antes de pedir otro código");
      }
      await this.enviar(user.id, email);
    }

    return { message: "Si la cuenta existe y no está verificada, te enviamos un código nuevo." };
  }

  /** Comprueba el código y marca el correo como verificado. Devuelve el id del usuario. */
  async verificar(correo: string, codigo: string) {
    const email = correo.trim().toLowerCase();
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { correo_institucional: email },
      select: { id: true, correo_verificado: true },
    });
    if (!user) throw new BadRequestException(MENSAJE_INVALIDO);
    if (user.correo_verificado) return user.id;

    const registro = await this.prisma.vERIFICACIONES_EMAIL.findFirst({
      where: { usuario_id: user.id, verificado: false, proposito: "verificacion" },
      orderBy: { creado_en: "desc" },
    });

    if (!registro || registro.expiracion < new Date() || registro.intentos >= MAX_INTENTOS) {
      throw new BadRequestException(MENSAJE_INVALIDO);
    }

    const coincide = await CompareHash(codigo, registro.codigo_hash).catch(() => false);
    if (!coincide) {
      await this.prisma.vERIFICACIONES_EMAIL.update({
        where: { id: registro.id },
        data: { intentos: { increment: 1 } },
      });
      throw new BadRequestException(MENSAJE_INVALIDO);
    }

    await this.prisma.$transaction([
      this.prisma.uSUARIOS.update({
        where: { id: user.id },
        data: { correo_verificado: true },
      }),
      this.prisma.vERIFICACIONES_EMAIL.update({
        where: { id: registro.id },
        data: { verificado: true },
      }),
    ]);

    return user.id;
  }
}
