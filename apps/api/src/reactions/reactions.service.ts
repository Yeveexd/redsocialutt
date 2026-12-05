import { Injectable, NotFoundException } from "@nestjs/common";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { findVisiblePost } from "../common/utils/blocks.util.js";

export const REACTION_TYPES = ["me_gusta", "no_me_gusta"] as const;
export type ReactionType = (typeof REACTION_TYPES)[number];

@Injectable()
export class ReactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /**
   * Reacciona a una publicación. Si ya tenía la misma reacción la quita
   * (toggle); si tenía la contraria la reemplaza.
   */
  async react(postId: string, tipo: ReactionType, user: AuthenticatedUser) {
    const publicacion = await this.findVisiblePost(postId, user.id);
    const key = {
      usuario_id_publicacion_id: { usuario_id: user.id, publicacion_id: postId },
    };

    const actual = await this.prisma.rEACCIONES.findUnique({ where: key });

    let miReaccion: ReactionType | null = tipo;
    if (actual?.tipo === tipo) {
      await this.prisma.rEACCIONES.delete({ where: key });
      miReaccion = null;
    } else if (actual) {
      await this.prisma.rEACCIONES.update({ where: key, data: { tipo } });
    } else {
      await this.prisma.rEACCIONES.create({
        data: { usuario_id: user.id, publicacion_id: postId, tipo },
      });
    }

    if (miReaccion) {
      await this.notifications.notify({
        usuarioId: publicacion.autor_id,
        actorId: user.id,
        tipo: miReaccion,
        publicacionId: postId,
      });
    }

    return { publicacion_id: postId, mi_reaccion: miReaccion, ...(await this.counts(postId)) };
  }

  async remove(postId: string, user: AuthenticatedUser) {
    await this.prisma.rEACCIONES.deleteMany({
      where: { usuario_id: user.id, publicacion_id: postId },
    });
    return { publicacion_id: postId, mi_reaccion: null, ...(await this.counts(postId)) };
  }

  async findByPost(postId: string, user: AuthenticatedUser) {
    await this.findVisiblePost(postId, user.id);
    const reacciones = await this.prisma.rEACCIONES.findMany({
      where: { publicacion_id: postId },
      orderBy: { creado_en: "desc" },
      take: 100,
      include: {
        USUARIOS: {
          select: {
            id: true,
            nombre: true,
            apellidos: true,
            PERFILES: { select: { avatar_url: true } },
          },
        },
      },
    });

    return {
      ...(await this.counts(postId)),
      data: reacciones.map((r) => ({
        tipo: r.tipo,
        creado_en: r.creado_en,
        usuario: {
          id: r.USUARIOS.id,
          nombre: r.USUARIOS.nombre,
          apellidos: r.USUARIOS.apellidos,
          avatar_url: r.USUARIOS.PERFILES?.avatar_url ?? null,
        },
      })),
    };
  }

  private async counts(postId: string) {
    const grupos = await this.prisma.rEACCIONES.groupBy({
      by: ["tipo"],
      where: { publicacion_id: postId },
      _count: { _all: true },
    });
    const result = { me_gusta: 0, no_me_gusta: 0 };
    for (const g of grupos) {
      if (g.tipo === "me_gusta" || g.tipo === "no_me_gusta") {
        result[g.tipo] = g._count._all;
      }
    }
    return { ...result, reacciones: result.me_gusta + result.no_me_gusta };
  }

  private async findVisiblePost(postId: string, userId: string) {
    const publicacion = await findVisiblePost(this.prisma, postId, userId);
    if (!publicacion) throw new NotFoundException("Publicación no encontrada");
    return publicacion;
  }
}
