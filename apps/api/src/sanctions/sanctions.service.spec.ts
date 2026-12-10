import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { PrismaService } from "../prisma/prisma.service.js";
import { SanctionsService } from "./sanctions.service.js";

describe("SanctionsService", () => {
  let service: SanctionsService;
  const prisma = {
    uSUARIOS: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    sANCIONES: {
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    rEPORTES: { updateMany: vi.fn() },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SanctionsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<SanctionsService>(SanctionsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("prevents sanctioning oneself or another admin", async () => {
    await expect(
      service.create(
        { usuario_id: "a1", tipo: "suspension", motivo: "Test" },
        { id: "a1" },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    prisma.uSUARIOS.findUnique.mockResolvedValue({
      id: "a2",
      ROLES: { nombre: "administrador" },
    });

    await expect(
      service.create(
        { usuario_id: "a2", tipo: "suspension", motivo: "Test" },
        { id: "a1" },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
