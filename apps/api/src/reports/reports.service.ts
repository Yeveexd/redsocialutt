import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { StorageService } from "../storage/storage.services.js";
import {
  CreateReportDto,
  QueryReportsDto,
  ReportType,
  UpdateReportStatusDto,
} from "./dto/report.dto.js";

const CHAT_TAG_REGEX = /^\[CHAT:([0-9a-f-]{36})\]\s*(.*)$/is;

const userBriefSelect = {
  id: true,
  nombre: true,
  apellidos: true,
  correo_institucional: true,
  estado: true,
  PERFILES: { select: { avatar_url: true } },
} satisfies Prisma.USUARIOSSelect;

const reportInclude = {
  USUARIOS_REPORTES_reportante_idToUSUARIOS: { select: userBriefSelect },
  USUARIOS_REPORTES_usuario_reportado_idToUSUARIOS: { select: userBriefSelect },
  USUARIOS_REPORTES_revisado_porToUSUARIOS: {
    select: { id: true, nombre: true, apellidos: true },
  },
  PUBLICACIONES: {
    select: {
      id: true,
      contenido: true,
      tipo: true,
      creado_en: true,
      eliminada_en: true,
      MULTIMEDIA: {
        select: { id: true, tipo: true, url: true, mime_type: true },
      },
      USUARIOS_PUBLICACIONES_autor_idToUSUARIOS: { select: userBriefSelect },
    },
  },
  COMENTARIOS: {
    select: {
      id: true,
      contenido: true,
      publicacion_id: true,
      creado_en: true,
      eliminado_en: true,
      USUARIOS: { select: userBriefSelect },
    },
  },
  GRUPOS: {
    select: { id: true, nombre: true, tipo: true },
  },
} satisfies Prisma.REPORTESInclude;

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(dto: CreateReportDto, user: AuthenticatedUser) {
    const cleanDesc = dto.descripcion?.trim() || null;

    let data: Prisma.REPORTESUncheckedCreateInput = {
      reportante_id: user.id,
      motivo: dto.motivo.trim(),
      descripcion: cleanDesc,
      estado: "pendiente",
    };

    if (dto.tipo === "cuenta") {
      if (dto.objetivo_id === user.id) {
        throw new BadRequestException("No puedes reportarte a ti mismo");
      }
      const target = await this.prisma.uSUARIOS.findUnique({
        where: { id: dto.objetivo_id },
        select: { id: true },
      });
      if (!target) throw new NotFoundException("Usuario no encontrado");

      const dup = await this.prisma.rEPORTES.findFirst({
        where: {
          reportante_id: user.id,
          usuario_reportado_id: dto.objetivo_id,
          estado: "pendiente",
          NOT: { descripcion: { startsWith: "[CHAT:" } },
        },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException(
          "Ya enviaste un reporte pendiente para esta cuenta",
        );
      }

      data.usuario_reportado_id = dto.objetivo_id;
    } else if (dto.tipo === "publicacion") {
      const post = await this.prisma.pUBLICACIONES.findFirst({
        where: { id: dto.objetivo_id, eliminada_en: null },
        select: { id: true },
      });
      if (!post) throw new NotFoundException("Publicación no encontrada");

      const dup = await this.prisma.rEPORTES.findFirst({
        where: {
          reportante_id: user.id,
          publicacion_id: dto.objetivo_id,
          estado: "pendiente",
        },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException(
          "Ya enviaste un reporte pendiente para esta publicación",
        );
      }

      data.publicacion_id = dto.objetivo_id;
    } else if (dto.tipo === "comentario") {
      const comment = await this.prisma.cOMENTARIOS.findFirst({
        where: { id: dto.objetivo_id, eliminado_en: null },
        select: { id: true },
      });
      if (!comment) throw new NotFoundException("Comentario no encontrado");

      const dup = await this.prisma.rEPORTES.findFirst({
        where: {
          reportante_id: user.id,
          comentario_id: dto.objetivo_id,
          estado: "pendiente",
        },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException(
          "Ya enviaste un reporte pendiente para este comentario",
        );
      }

      data.comentario_id = dto.objetivo_id;
    } else if (dto.tipo === "grupo") {
      const grupo = await this.prisma.gRUPOS.findUnique({
        where: { id: dto.objetivo_id },
        select: { id: true },
      });
      if (!grupo) throw new NotFoundException("Grupo no encontrado");

      const dup = await this.prisma.rEPORTES.findFirst({
        where: {
          reportante_id: user.id,
          grupo_id: dto.objetivo_id,
          estado: "pendiente",
        },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException(
          "Ya enviaste un reporte pendiente para este grupo",
        );
      }

      data.grupo_id = dto.objetivo_id;
    } else if (dto.tipo === "conversacion") {
      const chat = await this.prisma.cHATS.findUnique({
        where: { id: dto.objetivo_id },
        select: {
          id: true,
          creador_id: true,
          MIEMBROS_CHAT: { select: { usuario_id: true } },
        },
      });
      if (!chat) throw new NotFoundException("Conversación no encontrada");

      const esMiembro = chat.MIEMBROS_CHAT.some(
        (m) => m.usuario_id === user.id,
      );
      if (!esMiembro) {
        throw new ForbiddenException(
          "Solo puedes reportar conversaciones en las que participas",
        );
      }

      const tag = `[CHAT:${chat.id}]`;
      const dup = await this.prisma.rEPORTES.findFirst({
        where: {
          reportante_id: user.id,
          estado: "pendiente",
          descripcion: { startsWith: tag },
        },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException(
          "Ya enviaste un reporte pendiente para esta conversación",
        );
      }

      const otroMiembro = chat.MIEMBROS_CHAT.find(
        (m) => m.usuario_id !== user.id,
      );
      data.usuario_reportado_id = otroMiembro?.usuario_id ?? chat.creador_id;
      data.descripcion = cleanDesc
        ? `${tag} ${cleanDesc}`.slice(0, 500)
        : tag;
    }

    const created = await this.prisma.rEPORTES.create({
      data,
      include: reportInclude,
    });

    return this.mapReport(created, new Map());
  }

  async findAll(query: QueryReportsDto) {
    const where: Prisma.REPORTESWhereInput = {};
    if (query.estado) where.estado = query.estado;

    if (query.tipo === "cuenta") {
      where.usuario_reportado_id = { not: null };
      where.OR = [
        { descripcion: null },
        { NOT: { descripcion: { startsWith: "[CHAT:" } } },
      ];
    } else if (query.tipo === "conversacion") {
      where.descripcion = { startsWith: "[CHAT:" };
    } else if (query.tipo === "publicacion") {
      where.publicacion_id = { not: null };
    } else if (query.tipo === "comentario") {
      where.comentario_id = { not: null };
    } else if (query.tipo === "grupo") {
      where.grupo_id = { not: null };
    }

    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    const [total, reportes] = await this.prisma.$transaction([
      this.prisma.rEPORTES.count({ where }),
      this.prisma.rEPORTES.findMany({
        where,
        include: reportInclude,
        orderBy: { creado_en: "desc" },
        skip: (pagina - 1) * limite,
        take: limite,
      }),
    ]);

    const chatIds = reportes
      .map((r) => this.extractChatTag(r.descripcion)?.chatId)
      .filter((id): id is string => Boolean(id));

    const chatMap = await this.loadChatsContext(chatIds);

    return {
      data: await Promise.all(
        reportes.map((r) => this.mapReport(r, chatMap)),
      ),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async stats() {
    const [
      totalPendientes,
      cuentas,
      conversaciones,
      publicaciones,
      comentarios,
      grupos,
    ] = await this.prisma.$transaction([
      this.prisma.rEPORTES.count({ where: { estado: "pendiente" } }),
      this.prisma.rEPORTES.count({
        where: {
          estado: "pendiente",
          usuario_reportado_id: { not: null },
          OR: [
            { descripcion: null },
            { NOT: { descripcion: { startsWith: "[CHAT:" } } },
          ],
        },
      }),
      this.prisma.rEPORTES.count({
        where: {
          estado: "pendiente",
          descripcion: { startsWith: "[CHAT:" },
        },
      }),
      this.prisma.rEPORTES.count({
        where: { estado: "pendiente", publicacion_id: { not: null } },
      }),
      this.prisma.rEPORTES.count({
        where: { estado: "pendiente", comentario_id: { not: null } },
      }),
      this.prisma.rEPORTES.count({
        where: { estado: "pendiente", grupo_id: { not: null } },
      }),
    ]);

    return {
      total_pendientes: totalPendientes,
      cuentas,
      conversaciones,
      publicaciones,
      comentarios,
      grupos,
    };
  }

  async updateStatus(
    id: string,
    dto: UpdateReportStatusDto,
    admin: AuthenticatedUser,
  ) {
    const existe = await this.prisma.rEPORTES.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existe) throw new NotFoundException("Reporte no encontrado");

    const resuelto =
      dto.estado === "resuelto" || dto.estado === "descartado"
        ? new Date()
        : null;

    const updated = await this.prisma.rEPORTES.update({
      where: { id },
      data: {
        estado: dto.estado,
        revisado_por: admin.id,
        resuelto_en: resuelto,
      },
      include: reportInclude,
    });

    const chatInfo = this.extractChatTag(updated.descripcion);
    const chatMap = chatInfo
      ? await this.loadChatsContext([chatInfo.chatId])
      : new Map();

    return this.mapReport(updated, chatMap);
  }

  private extractChatTag(
    descripcion: string | null | undefined,
  ): { chatId: string; text: string | null } | null {
    if (!descripcion) return null;
    const match = CHAT_TAG_REGEX.exec(descripcion);
    if (!match) return null;
    return {
      chatId: match[1],
      text: match[2]?.trim() || null,
    };
  }

  private async loadChatsContext(chatIds: string[]) {
    const map = new Map<string, any>();
    const unique = [...new Set(chatIds)];
    if (unique.length === 0) return map;

    const chats = await this.prisma.cHATS.findMany({
      where: { id: { in: unique } },
      select: {
        id: true,
        tipo: true,
        nombre: true,
        creado_en: true,
        MIEMBROS_CHAT: {
          select: {
            rol: true,
            USUARIOS: { select: userBriefSelect },
          },
        },
        MENSAJES: {
          orderBy: { enviado_en: "desc" },
          take: 15,
          select: {
            id: true,
            contenido: true,
            enviado_en: true,
            USUARIOS: {
              select: { id: true, nombre: true, apellidos: true },
            },
          },
        },
      },
    });

    for (const chat of chats) {
      map.set(chat.id, {
        id: chat.id,
        tipo: chat.tipo,
        nombre: chat.nombre,
        creado_en: chat.creado_en,
        miembros: chat.MIEMBROS_CHAT.map((m) => ({
          id: m.USUARIOS.id,
          nombre: m.USUARIOS.nombre,
          apellidos: m.USUARIOS.apellidos,
          correo_institucional: m.USUARIOS.correo_institucional,
          estado: m.USUARIOS.estado,
          avatar_url: m.USUARIOS.PERFILES?.avatar_url ?? null,
          rol: m.rol,
        })),
        mensajes_recientes: [...chat.MENSAJES].reverse().map((msg) => ({
          id: msg.id,
          contenido: msg.contenido,
          enviado_en: msg.enviado_en,
          remitente: msg.USUARIOS,
        })),
      });
    }

    return map;
  }

  private mapUser(u: any) {
    if (!u) return null;
    return {
      id: u.id,
      nombre: u.nombre,
      apellidos: u.apellidos,
      correo_institucional: u.correo_institucional,
      estado: u.estado,
      avatar_url: u.PERFILES?.avatar_url ?? null,
    };
  }

  private async resolveMediaUrl(url: string): Promise<string> {
    if (/^https?:\/\//i.test(url)) return url;
    try {
      return await this.storage.urlFirmada(url);
    } catch {
      return url;
    }
  }

  private async mapReport(r: any, chatMap: Map<string, any>) {
    const chatTag = this.extractChatTag(r.descripcion);

    let tipoObjetivo: ReportType = "cuenta";
    if (r.publicacion_id) tipoObjetivo = "publicacion";
    else if (r.comentario_id) tipoObjetivo = "comentario";
    else if (r.grupo_id) tipoObjetivo = "grupo";
    else if (chatTag) tipoObjetivo = "conversacion";

    const publicacion = r.PUBLICACIONES
      ? {
          id: r.PUBLICACIONES.id,
          contenido: r.PUBLICACIONES.contenido,
          tipo: r.PUBLICACIONES.tipo,
          creado_en: r.PUBLICACIONES.creado_en,
          eliminada_en: r.PUBLICACIONES.eliminada_en,
          autor: this.mapUser(
            r.PUBLICACIONES.USUARIOS_PUBLICACIONES_autor_idToUSUARIOS,
          ),
          multimedia: await Promise.all(
            (r.PUBLICACIONES.MULTIMEDIA ?? []).map(async (m: any) => ({
              id: m.id,
              tipo: m.tipo,
              mime_type: m.mime_type,
              url: await this.resolveMediaUrl(m.url),
            })),
          ),
        }
      : null;

    const comentario = r.COMENTARIOS
      ? {
          id: r.COMENTARIOS.id,
          contenido: r.COMENTARIOS.contenido,
          publicacion_id: r.COMENTARIOS.publicacion_id,
          creado_en: r.COMENTARIOS.creado_en,
          eliminado_en: r.COMENTARIOS.eliminado_en,
          autor: this.mapUser(r.COMENTARIOS.USUARIOS),
        }
      : null;

    return {
      id: r.id,
      tipo_objetivo: tipoObjetivo,
      motivo: r.motivo,
      descripcion: chatTag ? chatTag.text : r.descripcion,
      estado: r.estado,
      creado_en: r.creado_en,
      resuelto_en: r.resuelto_en,
      reportante: this.mapUser(r.USUARIOS_REPORTES_reportante_idToUSUARIOS),
      revisado_por: r.USUARIOS_REPORTES_revisado_porToUSUARIOS ?? null,
      usuario_reportado: this.mapUser(
        r.USUARIOS_REPORTES_usuario_reportado_idToUSUARIOS,
      ),
      publicacion,
      comentario,
      grupo: r.GRUPOS ?? null,
      chat_reportado: chatTag ? (chatMap.get(chatTag.chatId) ?? null) : null,
    };
  }
}
