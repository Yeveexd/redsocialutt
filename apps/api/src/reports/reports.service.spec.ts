import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { PrismaService } from "../prisma/prisma.service.js";
import { StorageService } from "../storage/storage.services.js";
import { ReportsService } from "./reports.service.js";

describe("ReportsService", () => {
  let service: ReportsService;
  const prisma = {
    uSUARIOS: { findUnique: vi.fn() },
    pUBLICACIONES: { findFirst: vi.fn() },
    cOMENTARIOS: { findFirst: vi.fn() },
    gRUPOS: { findUnique: vi.fn() },
    cHATS: { findUnique: vi.fn(), findMany: vi.fn() },
    rEPORTES: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const storage = { urlFirmada: vi.fn((k: string) => Promise.resolve(k)) };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        { provide: PrismaService, useValue: prisma },
        { provide: StorageService, useValue: storage },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("rejects self-reporting an account", async () => {
    await expect(
      service.create(
        { tipo: "cuenta", objetivo_id: "u1", motivo: "Spam" },
        { id: "u1" },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("rejects duplicate pending post report", async () => {
    prisma.pUBLICACIONES.findFirst.mockResolvedValue({ id: "p1" });
    prisma.rEPORTES.findFirst.mockResolvedValue({ id: "r1" });

    await expect(
      service.create(
        { tipo: "publicacion", objetivo_id: "p1", motivo: "Spam" },
        { id: "u1" },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("rejects reporting a conversation if user is not a member", async () => {
    prisma.cHATS.findUnique.mockResolvedValue({
      id: "c1",
      creador_id: "u2",
      MIEMBROS_CHAT: [{ usuario_id: "u2" }],
    });

    await expect(
      service.create(
        { tipo: "conversacion", objetivo_id: "c1", motivo: "Acoso" },
        { id: "u1" },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("creates a conversation report tagged with [CHAT:id] and maps it cleanly", async () => {
    const chatId = "11111111-1111-1111-1111-111111111111";
    prisma.cHATS.findUnique.mockResolvedValue({
      id: chatId,
      creador_id: "u2",
      MIEMBROS_CHAT: [{ usuario_id: "u1" }, { usuario_id: "u2" }],
    });
    prisma.rEPORTES.findFirst.mockResolvedValue(null);
    prisma.rEPORTES.create.mockResolvedValue({
      id: "rep-1",
      motivo: "Acoso",
      descripcion: `[CHAT:${chatId}] Mensajes ofensivos`,
      estado: "pendiente",
      creado_en: new Date(),
      resuelto_en: null,
      publicacion_id: null,
      comentario_id: null,
      grupo_id: null,
      USUARIOS_REPORTES_reportante_idToUSUARIOS: {
        id: "u1",
        nombre: "A",
        apellidos: "B",
        correo_institucional: "a@utt.edu.mx",
        estado: "activo",
      },
      USUARIOS_REPORTES_usuario_reportado_idToUSUARIOS: {
        id: "u2",
        nombre: "C",
        apellidos: "D",
        correo_institucional: "c@utt.edu.mx",
        estado: "activo",
      },
      USUARIOS_REPORTES_revisado_porToUSUARIOS: null,
      PUBLICACIONES: null,
      COMENTARIOS: null,
      GRUPOS: null,
    });

    const created = await service.create(
      {
        tipo: "conversacion",
        objetivo_id: chatId,
        motivo: "Acoso",
        descripcion: "Mensajes ofensivos",
      },
      { id: "u1" },
    );

    expect(created.tipo_objetivo).toBe("conversacion");
    expect(created.descripcion).toBe("Mensajes ofensivos");
    expect(prisma.rEPORTES.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          usuario_reportado_id: "u2",
          descripcion: `[CHAT:${chatId}] Mensajes ofensivos`,
        }),
      }),
    );
  });
});
