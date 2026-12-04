import { Test, TestingModule } from "@nestjs/testing";
import { UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service.js";
import { AuthService } from "./auth.service.js";

describe("AuthService token verification", () => {
  let service: AuthService;
  const prisma = {
    uSUARIOS: {
      findUnique: vi.fn(),
    },
  };
  const jwt = {
    verifyAsync: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    vi.clearAllMocks();
  });

  it("returns the active user for a valid bearer token", async () => {
    const user = {
      id: "user-id",
      correo_institucional: "student@utt.edu.mx",
      nombre: "Estudiante",
      apellidos: "UTT",
      rol_id: 1,
      estado: "activo",
    };
    jwt.verifyAsync.mockResolvedValue({ sub: user.id });
    prisma.uSUARIOS.findUnique.mockResolvedValue(user);

    await expect(
      service.verifyAccessToken("Bearer signed-token"),
    ).resolves.toEqual({
      valid: true,
      user: {
        id: user.id,
        correo_institucional: user.correo_institucional,
        nombre: user.nombre,
        apellidos: user.apellidos,
        rol_id: user.rol_id,
      },
    });
    expect(jwt.verifyAsync).toHaveBeenCalledWith("signed-token");
    expect(prisma.uSUARIOS.findUnique).toHaveBeenCalledWith({
      where: { id: user.id },
      select: expect.any(Object),
    });
  });

  it("rejects a missing bearer token", async () => {
    await expect(service.verifyAccessToken(undefined)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(jwt.verifyAsync).not.toHaveBeenCalled();
  });

  it("rejects expired or invalid tokens", async () => {
    jwt.verifyAsync.mockRejectedValue(new Error("jwt expired"));

    await expect(
      service.verifyAccessToken("Bearer expired-token"),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.uSUARIOS.findUnique).not.toHaveBeenCalled();
  });

  it("rejects tokens for inactive accounts", async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: "user-id" });
    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "user-id",
      estado: "inactivo",
    });

    await expect(
      service.verifyAccessToken("Bearer signed-token"),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
