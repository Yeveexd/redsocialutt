import { Test, TestingModule } from "@nestjs/testing";
import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service.js";
import { hashPassword } from "../common/utils/bcrypt/hash.util.js";
import { UserService } from "./user.service.js";

describe("UserService", () => {
  let service: UserService;
  const prisma = {
    uSUARIOS: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };
  const jwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    vi.clearAllMocks();
  });

  it("rechaza el login si el correo no está verificado", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "user-id",
      correo_institucional: "student@utt.edu.mx",
      password_hash: await hashPassword("StrongPassword123"),
      estado: "activo",
      correo_verificado: false,
      rol_id: 1,
      nombre: "Estudiante",
      apellidos: "UTT",
    });

    await expect(
      service.login({
        correo_institucional: "student@utt.edu.mx",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toMatchObject({ response: { error: "CORREO_NO_VERIFICADO" } });
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it("returns a JWT for an active user with a matching password", async () => {
    const user = {
      id: "user-id",
      correo_institucional: "student@utt.edu.mx",
      password_hash: await hashPassword("StrongPassword123"),
      estado: "activo",
      correo_verificado: true,
      rol_id: 1,
      nombre: "Estudiante",
      apellidos: "UTT",
    };
    prisma.uSUARIOS.findUnique.mockResolvedValue(user);
    prisma.uSUARIOS.update.mockResolvedValue(user);
    jwtService.signAsync.mockResolvedValue("signed-token");

    const result = await service.login({
      correo_institucional: " STUDENT@utt.edu.mx ",
      password_hash: "StrongPassword123",
    });

    expect(prisma.uSUARIOS.findUnique).toHaveBeenCalledWith({
      where: { correo_institucional: "student@utt.edu.mx" },
    });
    expect(jwtService.signAsync).toHaveBeenCalledWith(
      {
        sub: user.id,
        email: user.correo_institucional,
        rol_id: user.rol_id,
      },
      { jwtid: expect.any(String) },
    );
    expect(result).toEqual({
      access_token: "signed-token",
      token_type: "Bearer",
      user: {
        id: user.id,
        correo_institucional: user.correo_institucional,
        nombre: user.nombre,
        apellidos: user.apellidos,
        rol_id: user.rol_id,
      },
    });
    expect(prisma.uSUARIOS.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: user.id },
        data: { ultimo_acceso: expect.any(Date) },
      }),
    );
  });

  it("rejects an unknown account without signing a token", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue(null);

    await expect(
      service.login({
        correo_institucional: "missing@utt.edu.mx",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it("rejects a wrong password without signing a token", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "user-id",
      correo_institucional: "student@utt.edu.mx",
      password_hash: await hashPassword("DifferentPassword123"),
      estado: "activo",
      rol_id: 1,
      nombre: "Estudiante",
      apellidos: "UTT",
    });

    await expect(
      service.login({
        correo_institucional: "student@utt.edu.mx",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it("returns the same message when the account does not exist", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue(null);

    await expect(
      service.login({
        correo_institucional: "missing@utt.edu.mx",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toThrow("Credenciales incorrectas");
  });

  it("returns the same message when the password is wrong", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "user-id",
      correo_institucional: "student@utt.edu.mx",
      password_hash: await hashPassword("DifferentPassword123"),
      estado: "activo",
      rol_id: 1,
      nombre: "Estudiante",
      apellidos: "UTT",
    });

    await expect(
      service.login({
        correo_institucional: "student@utt.edu.mx",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toThrow("Credenciales incorrectas");
  });

  it("rejects a suspended account with the right password", async () => {
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "user-id",
      correo_institucional: "student@utt.edu.mx",
      password_hash: await hashPassword("StrongPassword123"),
      estado: "suspendido",
      rol_id: 1,
      nombre: "Estudiante",
      apellidos: "UTT",
    });

    await expect(
      service.login({
        correo_institucional: "student@utt.edu.mx",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it("rejects emails outside the institutional domains", async () => {
    await expect(
      service.login({
        correo_institucional: "someone@gmail.com",
        password_hash: "StrongPassword123",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.uSUARIOS.findUnique).not.toHaveBeenCalled();
  });

  it("is defined", () => {
    expect(service).toBeDefined();
  });
});
