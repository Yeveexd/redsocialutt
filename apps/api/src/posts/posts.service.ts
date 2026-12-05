import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import type { Prisma } from "../../generated/prisma/client.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { StorageService } from "../storage/storage.services.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import {
  CreatePostDto,
  QueryPostsDto,
  UploadedPostFile,
} from "./dto/post.dto.js";

const postInclude = {
  USUARIOS_PUBLICACIONES_autor_idToUSUARIOS: {
    select: {
      id: true,
      nombre: true,
      apellidos: true,
      correo_institucional: true,
      PERFILES: {
        select: {
          avatar_url: true,
          carrera_id: true,
          cuatrimestre: true,
        },
      },
    },
  },
  MULTIMEDIA: true,
  _count: {
    select: {
      COMENTARIOS: { where: { eliminado_en: null } },
      REACCIONES: true,
    },
  },
  PUBLICACIONES: {
    include: {
      USUARIOS_PUBLICACIONES_autor_idToUSUARIOS: {
        select: {
          id: true,
          nombre: true,
          apellidos: true,
          correo_institucional: true,
          PERFILES: {
            select: {
              avatar_url: true,
              carrera_id: true,
              cuatrimestre: true,
            },
          },
        },
      },
      MULTIMEDIA: true,
      _count: {
        select: {
          COMENTARIOS: { where: { eliminado_en: null } },
          REACCIONES: true,
        },
      },
    },
  },
} satisfies Prisma.PUBLICACIONESInclude;

interface ReactionContext {
  counts: Map<string, { me_gusta: number; no_me_gusta: number }>;
  mine: Map<string, string>;
}

interface MediaInput {
  tipo: string;
  url: string;
  mime_type: string;
  tamano_bytes: bigint;
}

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly notifications: NotificationsService,
  ) {}

  async create(
    dto: CreatePostDto,
    user: AuthenticatedUser,
    files: UploadedPostFile[] = [],
  ) {
    const totalMultimedia = files.length + (dto.multimedia?.length ?? 0);

    if (totalMultimedia > 10) {
      throw new BadRequestException(
        "Una publicación admite como máximo 10 archivos",
      );
    }

    if (
      !dto.contenido?.trim() &&
      totalMultimedia === 0 &&
      !dto.publicacion_origen_id
    ) {
      throw new BadRequestException(
        "La publicación debe tener texto, multimedia o una publicación compartida",
      );
    }

    const archivos = await this.uploadFiles(files, user.id);
    const multimedia: MediaInput[] = [
      ...archivos,
      ...(dto.multimedia ?? []).map((media) => {
        const tipoEsperado = media.mime_type.startsWith("video/")
          ? "video"
          : "imagen";

        if (media.tipo !== tipoEsperado) {
          throw new BadRequestException(
            `El tipo "${media.tipo}" no coincide con el MIME "${media.mime_type}"`,
          );
        }

        return {
          tipo: media.tipo,
          url: media.url,
          mime_type: media.mime_type,
          tamano_bytes: BigInt(media.tamano_bytes),
        };
      }),
    ];

    const tipoDerivado =
      multimedia.some((media) => media.tipo === "video")
        ? "video"
        : multimedia.length > 0
          ? "imagen"
          : "texto";

    if (dto.tipo && dto.tipo !== tipoDerivado) {
      throw new BadRequestException(
        `El tipo "${dto.tipo}" no coincide con el contenido enviado (${tipoDerivado})`,
      );
    }

    let origenAutorId: string | null = null;
    if (dto.publicacion_origen_id) {
      const origen = await this.prisma.pUBLICACIONES.findFirst({
        where: { id: dto.publicacion_origen_id, eliminada_en: null },
        select: { id: true, autor_id: true },
      });

      if (!origen) {
        throw new BadRequestException(
          "La publicación original no existe o fue eliminada",
        );
      }
      origenAutorId = origen.autor_id;
    }

    const publicacion = await this.prisma.pUBLICACIONES.create({
      data: {
        autor_id: user.id,
        contenido: dto.contenido?.trim() || null,
        tipo: tipoDerivado,
        publicacion_origen_id: dto.publicacion_origen_id ?? null,
        MULTIMEDIA:
          multimedia.length > 0
            ? {
                create: multimedia.map((media) => ({
                  tipo: media.tipo,
                  url: media.url,
                  mime_type: media.mime_type,
                  tamano_bytes: media.tamano_bytes,
                })),
              }
            : undefined,
      },
      include: postInclude,
    });

    if (origenAutorId && dto.publicacion_origen_id) {
      await this.notifications.notify({
        usuarioId: origenAutorId,
        actorId: user.id,
        tipo: "compartido",
        publicacionId: dto.publicacion_origen_id,
      });
    }

    return this.mapPost(publicacion, await this.reactionContext([publicacion], user.id));
  }

  async findAll(query: QueryPostsDto, user: AuthenticatedUser) {
    const AND: Prisma.PUBLICACIONESWhereInput[] = [{ eliminada_en: null }];

    if (query.autor_id) AND.push({ autor_id: query.autor_id });
    if (query.tipo) AND.push({ tipo: query.tipo });

    if (query.busqueda) {
      AND.push({
        contenido: {
          contains: query.busqueda,
          mode: "insensitive",
        },
      });
    }

    const bloqueados = await this.getBlockedUserIds(user.id);
    if (bloqueados.length > 0) {
      AND.push({ autor_id: { notIn: bloqueados } });
    }

    const where: Prisma.PUBLICACIONESWhereInput = { AND };
    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    const [total, publicaciones] = await this.prisma.$transaction([
      this.prisma.pUBLICACIONES.count({ where }),
      this.prisma.pUBLICACIONES.findMany({
        where,
        include: postInclude,
        orderBy: [{ creado_en: "desc" }, { id: "desc" }],
        skip: (pagina - 1) * limite,
        take: limite,
      }),
    ]);

    const ctx = await this.reactionContext(publicaciones, user.id);

    return {
      data: await Promise.all(
        publicaciones.map((publicacion) => this.mapPost(publicacion, ctx)),
      ),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const publicacion = await this.prisma.pUBLICACIONES.findFirst({
      where: { id, eliminada_en: null },
      include: postInclude,
    });

    if (!publicacion) {
      throw new NotFoundException("Publicación no encontrada");
    }

    const bloqueados = await this.getBlockedUserIds(user.id);
    if (bloqueados.includes(publicacion.autor_id)) {
      throw new NotFoundException("Publicación no encontrada");
    }

    return this.mapPost(publicacion, await this.reactionContext([publicacion], user.id));
  }

  async remove(id: string, user: AuthenticatedUser) {
    const publicacion = await this.prisma.pUBLICACIONES.findUnique({
      where: { id },
      select: { id: true, autor_id: true, eliminada_en: true },
    });

    if (!publicacion || publicacion.eliminada_en) {
      throw new NotFoundException("Publicación no encontrada");
    }

    const rol = user.rol ?? (await this.getRoleName(user.id));

    if (publicacion.autor_id !== user.id && rol !== "administrador") {
      throw new ForbiddenException(
        "Solo el autor o un administrador puede eliminar la publicación",
      );
    }

    await this.prisma.pUBLICACIONES.update({
      where: { id },
      data: {
        eliminada_en: new Date(),
        eliminada_por: user.id,
      },
    });

    return { message: "Publicación eliminada correctamente", id };
  }

  private async uploadFiles(
    files: UploadedPostFile[],
    userId: string,
  ): Promise<MediaInput[]> {
    return Promise.all(
      files.map(async (file) => {
        const extension = extname(file.originalname)
          .toLowerCase()
          .replace(/[^.a-z0-9]/g, "")
          .slice(0, 10);
        const key = `publicaciones/${userId}/${randomUUID()}${extension}`;

        await this.storage.subir(key, file.buffer, file.mimetype);

        return {
          tipo: file.mimetype.startsWith("video/") ? "video" : "imagen",
          url: key,
          mime_type: file.mimetype,
          tamano_bytes: BigInt(file.size),
        };
      }),
    );
  }

  private async getBlockedUserIds(userId: string): Promise<string[]> {
    const bloqueos = await this.prisma.bLOQUEOS.findMany({
      where: {
        OR: [{ bloqueador_id: userId }, { bloqueado_id: userId }],
      },
      select: { bloqueador_id: true, bloqueado_id: true },
    });

    const ids = new Set<string>();

    for (const bloqueo of bloqueos) {
      ids.add(
        bloqueo.bloqueador_id === userId
          ? bloqueo.bloqueado_id
          : bloqueo.bloqueador_id,
      );
    }

    return [...ids];
  }

  private async getRoleName(userId: string): Promise<string | undefined> {
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { id: userId },
      select: { ROLES: { select: { nombre: true } } },
    });

    return user?.ROLES.nombre;
  }

  private async reactionContext(
    publicaciones: any[],
    userId: string,
  ): Promise<ReactionContext> {
    const ids = new Set<string>();
    for (const publicacion of publicaciones) {
      ids.add(publicacion.id);
      if (publicacion.PUBLICACIONES?.id) ids.add(publicacion.PUBLICACIONES.id);
    }

    const counts: ReactionContext["counts"] = new Map();
    const mine: ReactionContext["mine"] = new Map();
    if (ids.size === 0) return { counts, mine };

    const [grupos, propias] = await Promise.all([
      this.prisma.rEACCIONES.groupBy({
        by: ["publicacion_id", "tipo"],
        where: { publicacion_id: { in: [...ids] } },
        _count: { _all: true },
      }),
      this.prisma.rEACCIONES.findMany({
        where: { usuario_id: userId, publicacion_id: { in: [...ids] } },
        select: { publicacion_id: true, tipo: true },
      }),
    ]);

    for (const grupo of grupos) {
      const actual = counts.get(grupo.publicacion_id) ?? {
        me_gusta: 0,
        no_me_gusta: 0,
      };
      if (grupo.tipo === "me_gusta" || grupo.tipo === "no_me_gusta") {
        actual[grupo.tipo] = grupo._count._all;
      }
      counts.set(grupo.publicacion_id, actual);
    }

    for (const reaccion of propias) {
      mine.set(reaccion.publicacion_id, reaccion.tipo);
    }

    return { counts, mine };
  }

  private async mapPost(publicacion: any, ctx?: ReactionContext): Promise<any> {
    const autor = publicacion.USUARIOS_PUBLICACIONES_autor_idToUSUARIOS;
    const origen = publicacion.PUBLICACIONES;

    return {
      id: publicacion.id,
      contenido: publicacion.contenido,
      tipo: publicacion.tipo,
      creado_en: publicacion.creado_en,
      eliminada_en: publicacion.eliminada_en,
      publicacion_origen_id: publicacion.publicacion_origen_id,
      autor: {
        id: autor.id,
        nombre: autor.nombre,
        apellidos: autor.apellidos,
        correo_institucional: autor.correo_institucional,
        avatar_url: autor.PERFILES?.avatar_url ?? null,
        carrera_id: autor.PERFILES?.carrera_id ?? null,
        cuatrimestre: autor.PERFILES?.cuatrimestre ?? null,
      },
      multimedia: await Promise.all(
        (publicacion.MULTIMEDIA ?? []).map((media: any) =>
          this.mapMedia(media),
        ),
      ),
      reacciones: publicacion._count?.REACCIONES ?? 0,
      me_gusta: ctx?.counts.get(publicacion.id)?.me_gusta ?? 0,
      no_me_gusta: ctx?.counts.get(publicacion.id)?.no_me_gusta ?? 0,
      mi_reaccion: ctx?.mine.get(publicacion.id) ?? null,
      comentarios: publicacion._count?.COMENTARIOS ?? 0,
      publicacion_origen:
        origen && !origen.eliminada_en
          ? await this.mapPost(origen, ctx)
          : null,
    };
  }

  private async mapMedia(media: any) {
    return {
      id: media.id,
      tipo: media.tipo,
      url: await this.resolveMediaUrl(media.url),
      mime_type: media.mime_type,
      tamano_bytes: Number(media.tamano_bytes),
      creado_en: media.creado_en,
    };
  }

  private async resolveMediaUrl(url: string): Promise<string> {
    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    try {
      return await this.storage.urlFirmada(url);
    } catch {
      return url;
    }
  }
}