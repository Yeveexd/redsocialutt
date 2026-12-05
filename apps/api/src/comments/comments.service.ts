import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import {
  blockedUserIds,
  findVisiblePost,
} from "../common/utils/blocks.util.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateCommentDto, QueryCommentsDto } from "./dto/comment.dto.js";

const commentInclude = {
  USUARIOS: {
    select: {
      id: true,
      nombre: true,
      apellidos: true,
      correo_institucional: true,
      PERFILES: { select: { avatar_url: true } },
    },
  },
} as const;

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async create(dto: CreateCommentDto, user: AuthenticatedUser) {
    const publicacion = await findVisiblePost(
      this.prisma,
      dto.publicacion_id,
      user.id,
    );
    if (!publicacion) throw new NotFoundException("Publicación no encontrada");

    const comentario = await this.prisma.cOMENTARIOS.create({
      data: {
        publicacion_id: dto.publicacion_id,
        autor_id: user.id,
        contenido: dto.contenido,
      },
      include: commentInclude,
    });

    await this.notifications.notify({
      usuarioId: publicacion.autor_id,
      actorId: user.id,
      tipo: "comentario",
      publicacionId: publicacion.id,
    });

    return this.map(comentario);
  }

  async findByPost(
    postId: string,
    query: QueryCommentsDto,
    user: AuthenticatedUser,
  ) {
    const publicacion = await findVisiblePost(this.prisma, postId, user.id);
    if (!publicacion) throw new NotFoundException("Publicación no encontrada");

    const bloqueados = await blockedUserIds(this.prisma, user.id);
    const where = {
      publicacion_id: postId,
      eliminado_en: null,
      ...(bloqueados.length > 0 ? { autor_id: { notIn: bloqueados } } : {}),
    };
    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    const [total, comentarios] = await this.prisma.$transaction([
      this.prisma.cOMENTARIOS.count({ where }),
      this.prisma.cOMENTARIOS.findMany({
        where,
        include: commentInclude,
        orderBy: [{ creado_en: "asc" }, { id: "asc" }],
        skip: (pagina - 1) * limite,
        take: limite,
      }),
    ]);

    return {
      data: comentarios.map((c) => this.map(c)),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async remove(id: string, user: AuthenticatedUser) {
    const comentario = await this.prisma.cOMENTARIOS.findUnique({
      where: { id },
      select: {
        id: true,
        autor_id: true,
        eliminado_en: true,
        PUBLICACIONES: { select: { autor_id: true } },
      },
    });

    if (!comentario || comentario.eliminado_en) {
      throw new NotFoundException("Comentario no encontrado");
    }

    const esAutor = comentario.autor_id === user.id;
    const esDuenoPublicacion = comentario.PUBLICACIONES.autor_id === user.id;
    const esAdmin = (user.rol ?? (await this.getRoleName(user.id))) === "administrador";

    if (!esAutor && !esDuenoPublicacion && !esAdmin) {
      throw new ForbiddenException(
        "Solo el autor, el dueño de la publicación o un administrador puede eliminar el comentario",
      );
    }

    await this.prisma.cOMENTARIOS.update({
      where: { id },
      data: { eliminado_en: new Date() },
    });

    return { message: "Comentario eliminado correctamente", id };
  }

  private async getRoleName(userId: string) {
    const u = await this.prisma.uSUARIOS.findUnique({
      where: { id: userId },
      select: { ROLES: { select: { nombre: true } } },
    });
    return u?.ROLES.nombre;
  }

  private map(c: any) {
    return {
      id: c.id,
      publicacion_id: c.publicacion_id,
      contenido: c.contenido,
      creado_en: c.creado_en,
      autor: {
        id: c.USUARIOS.id,
        nombre: c.USUARIOS.nombre,
        apellidos: c.USUARIOS.apellidos,
        correo_institucional: c.USUARIOS.correo_institucional,
        avatar_url: c.USUARIOS.PERFILES?.avatar_url ?? null,
      },
    };
  }
}
