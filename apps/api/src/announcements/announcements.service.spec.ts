import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { PrismaService } from "../prisma/prisma.service.js";
import { AnnouncementsGateway } from "./announcements.gateway.js";
import { AnnouncementsService } from "./announcements.service.js";

describe("AnnouncementsService", () => {
  let service: AnnouncementsService;
  const prisma = {
    cARRERAS: { findUnique: vi.fn() },
    aVISOS: { create: vi.fn() },
    uSUARIOS: { findMany: vi.fn() },
    nOTIFICACIONES: { createMany: vi.fn() },
  };
  const gateway = { emitAnnouncement: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementsService,
        { provide: PrismaService, useValue: prisma },
        { provide: AnnouncementsGateway, useValue: gateway },
      ],
    }).compile();

    service = module.get<AnnouncementsService>(AnnouncementsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("creates notifications for target users even when urgente is false", async () => {
    prisma.aVISOS.create.mockResolvedValue({
      id: "av-1",
      titulo: "Aviso oficial",
      contenido: "Contenido",
      categoria: "administrativo",
      urgente: false,
      alcance: "general",
      carrera_id: null,
      cuatrimestre: null,
      publicado_en: new Date(),
      USUARIOS: {
        id: "admin-1",
        nombre: "Admin",
        apellidos: "UTT",
        correo_institucional: "admin@uttcampus.edu.mx",
        PERFILES: null,
      },
      CARRERAS: null,
    });
    prisma.uSUARIOS.findMany.mockResolvedValue([{ id: "u-1" }, { id: "u-2" }]);

    await service.create(
      {
        titulo: "Aviso oficial",
        contenido: "Contenido",
        categoria: "administrativo",
        urgente: false,
        alcance: "general",
      },
      { id: "admin-1" },
    );

    expect(prisma.nOTIFICACIONES.createMany).toHaveBeenCalledWith({
      data: [
        { usuario_id: "u-1", actor_id: "admin-1", tipo: "aviso", aviso_id: "av-1" },
        { usuario_id: "u-2", actor_id: "admin-1", tipo: "aviso", aviso_id: "av-1" },
      ],
    });
    expect(gateway.emitAnnouncement).toHaveBeenCalled();
  });
});
