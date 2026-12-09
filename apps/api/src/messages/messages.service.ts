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
import {
  QueryMessagesDto,
  SendMessageDto,
  UploadedMessageFile,
} from "./dto/message.dto.js";
import { messageInclude } from "./message.include.js";
import { mapMessage } from "./message.mapper.js";

interface MediaInput {
  tipo: string;
  url: string;
  mime_type: string;
  tamano_bytes: bigint;
}

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async list(chatId: string, user: AuthenticatedUser, query: QueryMessagesDto) {
    await this.getMembership(chatId, user.id);

    const limite = query.limite ?? 30;
    const where: Prisma.MENSAJESWhereInput = { chat_id: chatId };

    if (query.antes_de) {
      const fecha = new Date(query.antes_de);

      if (!Number.isNaN(fecha.getTime())) {
        where.enviado_en = { lt: fecha };
      }
    }

    const mensajes = await this.prisma.mENSAJES.findMany({
      where,
      include: messageInclude,
      orderBy: { enviado_en: "desc" },
      take: limite,
    });

    return {
      data: await Promise.all(
        mensajes
          .reverse()
          .map((mensaje) => mapMessage(mensaje, this.storage)),
      ),
      meta: {
        chat_id: chatId,
        limite,
        antes_de: query.antes_de ?? null,
      },
    };
  }

  async create(
    chatId: string,
    user: AuthenticatedUser,
    dto: SendMessageDto,
    files: UploadedMessageFile[] = [],
  ) {
    const membrecia = await this.getMembership(chatId, user.id);
    await this.ensureNotBlocked(chatId, user.id);

    const totalMultimedia = files.length + (dto.multimedia?.length ?? 0);

    if (totalMultimedia > 10) {
      throw new BadRequestException(
        "Un mensaje admite como máximo 10 archivos",
      );
    }

    if (!dto.contenido?.trim() && totalMultimedia === 0) {
      throw new BadRequestException(
        "El mensaje debe tener texto o multimedia",
      );
    }

    const archivos = await this.uploadFiles(files, chatId, user.id);
    const multimedia: MediaInput[] = [
      ...archivos,
      ...(dto.multimedia ?? []).map((media) => {
        const tipoEsperado = media.mime_type.startsWith("video/")
          ? "video"
          : media.mime_type.startsWith("image/")
            ? "imagen"
            : "documento";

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

    const mensaje = await this.prisma.mENSAJES.create({
      data: {
        chat_id: chatId,
        remitente_id: user.id,
        contenido: dto.contenido?.trim() || null,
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
      include: messageInclude,
    });

    if (membrecia.eliminado || membrecia.archivado) {
      await this.prisma.mIEMBROS_CHAT.update({
        where: {
          chat_id_usuario_id: { chat_id: chatId, usuario_id: user.id },
        },
        data: { eliminado: false, archivado: false },
      });
    }

    return mapMessage(mensaje, this.storage);
  }

  async getMembership(chatId: string, userId: string) {
    const chat = await this.prisma.cHATS.findUnique({
      where: { id: chatId },
      select: { id: true },
    });

    if (!chat) {
      throw new NotFoundException("Chat no encontrado");
    }

    const miembro = await this.prisma.mIEMBROS_CHAT.findUnique({
      where: {
        chat_id_usuario_id: { chat_id: chatId, usuario_id: userId },
      },
    });

    if (!miembro) {
      throw new ForbiddenException("No perteneces a este chat");
    }

    return miembro;
  }

  private async ensureNotBlocked(chatId: string, userId: string) {
    const chat = await this.prisma.cHATS.findUnique({
      where: { id: chatId },
      select: {
        tipo: true,
        MIEMBROS_CHAT: { select: { usuario_id: true } },
      },
    });

    if (!chat || chat.tipo !== "privado") {
      return;
    }

    const otros = chat.MIEMBROS_CHAT.map((miembro) => miembro.usuario_id)
      .filter((id) => id !== userId);

    if (otros.length === 0) {
      return;
    }

    const bloqueo = await this.prisma.bLOQUEOS.findFirst({
      where: {
        OR: [
          { bloqueador_id: userId, bloqueado_id: { in: otros } },
          { bloqueado_id: userId, bloqueador_id: { in: otros } },
        ],
      },
      select: { bloqueador_id: true },
    });

    if (bloqueo) {
      throw new ForbiddenException(
        "No puedes enviar mensajes a este usuario",
      );
    }
  }

  private async uploadFiles(
    files: UploadedMessageFile[],
    chatId: string,
    userId: string,
  ): Promise<MediaInput[]> {
    return Promise.all(
      files.map(async (file) => {
        const extension = extname(file.originalname)
          .toLowerCase()
          .replace(/[^.a-z0-9]/g, "")
          .slice(0, 10);
        const key = `chats/${chatId}/${userId}/${randomUUID()}${extension}`;

        await this.storage.subir(key, file.buffer, file.mimetype);

        return {
          tipo: file.mimetype.startsWith("video/")
            ? "video"
            : file.mimetype.startsWith("image/")
              ? "imagen"
              : "documento",
          url: key,
          mime_type: file.mimetype,
          tamano_bytes: BigInt(file.size),
        };
      }),
    );
  }
}
