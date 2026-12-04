import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  findRecent() {
    return this.prisma.pUBLICACIONES.findMany({
      where: { eliminada_en: null },
      orderBy: { creado_en: "desc" },
      include: {
        USUARIOS_PUBLICACIONES_autor_idToUSUARIOS: {
          select: {
            nombre: true,
            apellidos: true,
            PERFILES: {
              select: {
                avatar_url: true,
                CARRERAS: { select: { nombre: true } },
              },
            },
          },
        },
      },
    });
  }

  createPost(authorId: string, content: unknown) {
    if (typeof content !== "string" || !content.trim()) {
      throw new BadRequestException(
        "El contenido de la publicación es obligatorio",
      );
    }

    return this.prisma.pUBLICACIONES.create({
      data: {
        autor_id: authorId,
        contenido: content.trim(),
        tipo: "TEXTO",
      },
      include: {
        USUARIOS_PUBLICACIONES_autor_idToUSUARIOS: {
          select: {
            nombre: true,
            apellidos: true,
            PERFILES: {
              select: {
                avatar_url: true,
                CARRERAS: { select: { nombre: true } },
              },
            },
          },
        },
      },
    });
  }
}
