import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { PrismaService } from "../prisma/prisma.service.js";
import { CareersService } from "./careers.service.js";

describe("CareersService", () => {
  let service: CareersService;
  const prisma = {
    cARRERAS: { findMany: vi.fn() },
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CareersService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CareersService>(CareersService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("returns ordered careers", async () => {
    prisma.cARRERAS.findMany.mockResolvedValue([
      { id: 1, nombre: "TIDSM", edificio: "Edificio A" },
    ]);

    const res = await service.findAll();
    expect(res).toEqual({
      data: [{ id: 1, nombre: "TIDSM", edificio: "Edificio A" }],
    });
  });
});
