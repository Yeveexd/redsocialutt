import { Injectable, NotFoundException } from "@nestjs/common";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";

export type NotificationType =
  | "aviso"
  | "comentario"
  | "me_gusta"
  | "no_me_gusta"
  | "compartido"
  | "solicitud_amistad";

interface NotifyInput {
  usuarioId: string;
  actorId: string;
  tipo: NotificationType;
  publicacionId?: string | null;
  avisoId?: string | null;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Crea una notificación. No notifica al usuario sobre sus propias acciones. */
  async notify(input: NotifyInput): Promise<void> {
    if (input.usuarioId === input.actorId) return;

    try {
      await this.prisma.nOTIFICACIONES.create({
        data: {
          usuario_id: input.usuarioId,
          actor_id: input.actorId,
          tipo: input.tipo,
          publicacion_id: input.publicacionId ?? null,
          aviso_id: input.avisoId ?? null,
        },
      });
    } catch (error) {
      // Una notificación fallida no debe romper la acción principal
      console.warn("No se pudo crear la notificación:", error);
    }
  }

  async findAll(user: AuthenticatedUser, pagina = 1, limite = 20) {
    const where = { usuario_id: user.id };

    const [total, noLeidas, notificaciones] = await this.prisma.$transaction([
      this.prisma.nOTIFICACIONES.count({ where }),
      this.prisma.nOTIFICACIONES.count({ where: { ...where, leida: false } }),
      this.prisma.nOTIFICACIONES.findMany({
        where,
        orderBy: { creado_en: "desc" },
        skip: (pagina - 1) * limite,
        take: limite,
        include: {
          USUARIOS_NOTIFICACIONES_actor_idToUSUARIOS: {
            select: {
              id: true,
              nombre: true,
              apellidos: true,
              PERFILES: { select: { avatar_url: true } },
            },
          },
          AVISOS: { select: { id: true, titulo: true } },
          PUBLICACIONES: { select: { id: true, contenido: true } },
        },
      }),
    ]);

    return {
      data: notificaciones.map((n) => {
        const actor = n.USUARIOS_NOTIFICACIONES_actor_idToUSUARIOS;
        return {
          id: n.id,
          tipo: n.tipo,
          leida: n.leida,
          creado_en: n.creado_en,
          actor: actor
            ? {
                id: actor.id,
                nombre: actor.nombre,
                apellidos: actor.apellidos,
                avatar_url: actor.PERFILES?.avatar_url ?? null,
              }
            : null,
          aviso: n.AVISOS,
          publicacion: n.PUBLICACIONES,
        };
      }),
      meta: {
        pagina,
        limite,
        total,
        no_leidas: noLeidas,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async unreadCount(user: AuthenticatedUser) {
    const total = await this.prisma.nOTIFICACIONES.count({
      where: { usuario_id: user.id, leida: false },
    });
    return { no_leidas: total };
  }

  async markRead(id: string, user: AuthenticatedUser) {
    const result = await this.prisma.nOTIFICACIONES.updateMany({
      where: { id, usuario_id: user.id },
      data: { leida: true },
    });
    if (result.count === 0) {
      throw new NotFoundException("Notificación no encontrada");
    }
    return { id, leida: true };
  }

  async markAllRead(user: AuthenticatedUser) {
    const result = await this.prisma.nOTIFICACIONES.updateMany({
      where: { usuario_id: user.id, leida: false },
      data: { leida: true },
    });
    return { actualizadas: result.count };
  }
}
