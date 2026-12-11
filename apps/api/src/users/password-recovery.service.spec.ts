import { BadRequestException } from "@nestjs/common";
import { vi } from "vitest";
import {
  CompareHash,
  hashPassword,
} from "../common/utils/bcrypt/hash.util.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { MailService } from "./mail.service.js";
import { PasswordRecoveryService } from "./password-recovery.service.js";

describe("PasswordRecoveryService", () => {
  const prisma = {
    uSUARIOS: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    vERIFICACIONES_EMAIL: {
      updateMany: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const mail = { enviarCodigo: vi.fn() };

  const service = new PasswordRecoveryService(
    prisma as unknown as PrismaService,
    mail as unknown as MailService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
    prisma.$transaction.mockResolvedValue([]);
    prisma.uSUARIOS.update.mockResolvedValue({});
    prisma.vERIFICACIONES_EMAIL.updateMany.mockResolvedValue({ count: 0 });
    prisma.vERIFICACIONES_EMAIL.create.mockResolvedValue({});
    prisma.vERIFICACIONES_EMAIL.update.mockResolvedValue({});
  });

  it("responde igual aunque el correo no exista", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue(null);

    const res = await service.solicitar("nadie@utt.edu.mx");

    expect(res.message).toContain("Si el correo");
    expect(mail.enviarCodigo).not.toHaveBeenCalled();
    expect(prisma.vERIFICACIONES_EMAIL.create).not.toHaveBeenCalled();
  });

  it("guarda el código hasheado y lo envía al usuario", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "u1",
      correo_institucional: "alumno@utt.edu.mx",
    });

    await service.solicitar("alumno@utt.edu.mx");

    const data = prisma.vERIFICACIONES_EMAIL.create.mock.calls[0][0].data;
    expect(data.usuario_id).toBe("u1");
    expect(data.expiracion.getTime()).toBeGreaterThan(Date.now());

    const codigo = mail.enviarCodigo.mock.calls[0][1];
    expect(codigo).toMatch(/^[0-9]{6}$/);
    expect(await CompareHash(codigo, data.codigo_hash)).toBe(true);
  });

  it("invalida los códigos anteriores al pedir uno nuevo", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "u1",
      correo_institucional: "alumno@utt.edu.mx",
    });

    await service.solicitar("alumno@utt.edu.mx");

    expect(prisma.vERIFICACIONES_EMAIL.updateMany).toHaveBeenCalledWith({
      where: { usuario_id: "u1", verificado: false, proposito: "recuperacion" },
      data: { verificado: true },
    });
  });

  it("rechaza un código incorrecto e incrementa los intentos", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({ id: "u1" });
    prisma.vERIFICACIONES_EMAIL.findFirst.mockResolvedValue({
      id: 1,
      codigo_hash: await hashPassword("999999"),
      expiracion: new Date(Date.now() + 60_000),
      intentos: 0,
    });

    await expect(
      service.restablecer({
        correo_institucional: "alumno@utt.edu.mx",
        codigo: "111111",
        password_nueva: "NuevaClave123",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.vERIFICACIONES_EMAIL.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { intentos: { increment: 1 } },
    });
  });

  it("rechaza un código expirado o sin intentos disponibles", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({ id: "u1" });
    prisma.vERIFICACIONES_EMAIL.findFirst.mockResolvedValue({
      id: 1,
      codigo_hash: await hashPassword("123456"),
      expiracion: new Date(Date.now() - 1_000),
      intentos: 0,
    });

    await expect(
      service.restablecer({
        correo_institucional: "alumno@utt.edu.mx",
        codigo: "123456",
        password_nueva: "NuevaClave123",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("cambia la contraseña con un código válido y lo marca como usado", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({ id: "u1" });
    prisma.vERIFICACIONES_EMAIL.findFirst.mockResolvedValue({
      id: 7,
      codigo_hash: await hashPassword("123456"),
      expiracion: new Date(Date.now() + 60_000),
      intentos: 0,
    });

    const res = await service.restablecer({
      correo_institucional: "alumno@utt.edu.mx",
      codigo: "123456",
      password_nueva: "NuevaClave123",
    });

    expect(res.message).toContain("actualizada");
    expect(prisma.$transaction).toHaveBeenCalled();

    const { data } = prisma.uSUARIOS.update.mock.calls[0][0];
    expect(await CompareHash("NuevaClave123", data.password_hash)).toBe(true);
    expect(prisma.vERIFICACIONES_EMAIL.update).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { verificado: true },
    });
  });
});
