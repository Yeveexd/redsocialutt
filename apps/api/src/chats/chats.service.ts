import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { messageInclude } from "../messages/message.include.js";
import { mapMessage } from "../messages/message.mapper.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { StorageService } from "../storage/storage.services.js";
import {
  AddChatMemberDto,
  ChatMemberRole,
  CreateGroupChatDto,
  CreatePrivateChatDto,
  QueryChatsDto,
  UpdateChatMemberDto,
  UpdateChatPreferencesDto,
} from "./dto/chat.dto.js";

const chatMemberUserSelect = {
  id: true,
  nombre: true,
  apellidos: true,
  PERFILES: {
    select: { avatar_url: true },
  },
} satisfies Prisma.USUARIOSSelect;

export const chatInclude = {
  MIEMBROS_CHAT: {
    include: {
      USUARIOS: { select: chatMemberUserSelect },
    },
  },
  MENSAJES: {
    orderBy: { enviado_en: "desc" },
    take: 1,
    include: messageInclude,
  },
} satisfies Prisma.CHATSInclude;

@Injectable()
export class ChatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async createPrivate(dto: CreatePrivateChatDto, user: AuthenticatedUser) {
    if (dto.usuario_id === user.id) {
      throw new BadRequestException(
        "No puedes crear un chat contigo mismo",
      );
    }

    const destino = await this.ensureUser(dto.usuario_id);
    await this.ensureNotBlocked(user.id, destino.id);

    const existente = await this.prisma.cHATS.findFirst({
      where: {
        tipo: "privado",
        AND: [
          { MIEMBROS_CHAT: { some: { usuario_id: user.id } } },
          { MIEMBROS_CHAT: { some: { usuario_id: destino.id } } },
        ],
      },
      include: chatInclude,
    });

    if (existente) {
      await this.prisma.mIEMBROS_CHAT.update({
        where: {
          chat_id_usuario_id: {
            chat_id: existente.id,
            usuario_id: user.id,
          },
        },
        data: { eliminado: false },
      });

      return this.mapChat(existente, user.id);
    }

    const chat = await this.prisma.cHATS.create({
      data: {
        tipo: "privado",
        creador_id: user.id,
        MIEMBROS_CHAT: {
          create: [
            { usuario_id: user.id, rol: "miembro" },
            { usuario_id: destino.id, rol: "miembro" },
          ],
        },
      },
      include: chatInclude,
    });

    return this.mapChat(chat, user.id);
  }

  async createGroup(dto: CreateGroupChatDto, user: AuthenticatedUser) {
    const miembros = [...new Set(dto.miembros_ids ?? [])].filter(
      (id) => id !== user.id,
    );

    if (miembros.length === 0) {
      throw new BadRequestException(
        "El grupo debe tener al menos un miembro además del creador",
      );
    }

    await this.ensureUsers(miembros);
    await this.ensureNotBlockedMany(user.id, miembros);

    const chat = await this.prisma.cHATS.create({
      data: {
        tipo: "grupal",
        nombre: dto.nombre,
        creador_id: user.id,
        MIEMBROS_CHAT: {
          create: [
            { usuario_id: user.id, rol: "administrador" },
            ...miembros.map((id) => ({
              usuario_id: id,
              rol: "miembro",
            })),
          ],
        },
      },
      include: chatInclude,
    });

    return this.mapChat(chat, user.id);
  }

  async findAll(query: QueryChatsDto, user: AuthenticatedUser) {
    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    const where: Prisma.CHATSWhereInput = {
      MIEMBROS_CHAT: {
        some: { usuario_id: user.id, eliminado: false },
      },
    };

    if (query.busqueda?.trim()) {
      where.nombre = {
        contains: query.busqueda.trim(),
        mode: "insensitive",
      };
    }

    const [total, chats] = await this.prisma.$transaction([
      this.prisma.cHATS.count({ where }),
      this.prisma.cHATS.findMany({
        where,
        include: chatInclude,
        orderBy: { creado_en: "desc" },
        skip: (pagina - 1) * limite,
        take: limite,
      }),
    ]);

    return {
      data: await Promise.all(
        chats.map((chat) => this.mapChat(chat, user.id)),
      ),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async findOne(chatId: string, user: AuthenticatedUser) {
    const chat = await this.prisma.cHATS.findFirst({
      where: {
        id: chatId,
        MIEMBROS_CHAT: { some: { usuario_id: user.id } },
      },
      include: chatInclude,
    });

    if (!chat) {
      throw new NotFoundException("Chat no encontrado");
    }

    return this.mapChat(chat, user.id);
  }

  async addMember(
    chatId: string,
    dto: AddChatMemberDto,
    user: AuthenticatedUser,
  ) {
    await this.getGroupForAdmin(chatId, user.id);
    const destino = await this.ensureUser(dto.usuario_id);

    const existente = await this.prisma.mIEMBROS_CHAT.findUnique({
      where: {
        chat_id_usuario_id: {
          chat_id: chatId,
          usuario_id: destino.id,
        },
      },
    });

    if (existente) {
      throw new BadRequestException("El usuario ya pertenece al chat");
    }

    await this.ensureNotBlocked(user.id, destino.id);

    await this.prisma.mIEMBROS_CHAT.create({
      data: {
        chat_id: chatId,
        usuario_id: destino.id,
        rol: dto.rol ?? "miembro",
      },
    });

    return this.findOne(chatId, user);
  }

  async updateMemberRole(
    chatId: string,
    usuarioId: string,
    dto: UpdateChatMemberDto,
    user: AuthenticatedUser,
  ) {
    await this.getGroupForAdmin(chatId, user.id);
    const miembro = await this.getMember(chatId, usuarioId);

    if (miembro.rol === "administrador" && dto.rol !== "administrador") {
      await this.ensureAnotherAdmin(chatId, usuarioId);
    }

    await this.prisma.mIEMBROS_CHAT.update({
      where: {
        chat_id_usuario_id: {
          chat_id: chatId,
          usuario_id: usuarioId,
        },
      },
      data: { rol: dto.rol as ChatMemberRole },
    });

    return this.findOne(chatId, user);
  }

  async removeMember(
    chatId: string,
    usuarioId: string,
    user: AuthenticatedUser,
  ) {
    const chat = await this.getChat(chatId);
    const miembro = await this.getMember(chatId, usuarioId);
    const esPropio = usuarioId === user.id;

    if (!esPropio) {
      await this.getGroupForAdmin(chatId, user.id);
    }

    if (
      chat.tipo === "grupal" &&
      miembro.rol === "administrador" &&
      esPropio
    ) {
      await this.ensureAnotherAdmin(chatId, usuarioId);
    }

    if (esPropio && chat.tipo === "privado") {
      await this.prisma.mIEMBROS_CHAT.update({
        where: {
          chat_id_usuario_id: {
            chat_id: chatId,
            usuario_id: usuarioId,
          },
        },
        data: { eliminado: true, archivado: true },
      });

      return {
        message: "Chat eliminado de tu lista",
        chat_id: chatId,
      };
    }

    await this.prisma.mIEMBROS_CHAT.delete({
      where: {
        chat_id_usuario_id: {
          chat_id: chatId,
          usuario_id: usuarioId,
        },
      },
    });

    return {
      message: esPropio
        ? "Saliste del chat correctamente"
        : "Miembro eliminado del chat",
      chat_id: chatId,
      usuario_id: usuarioId,
    };
  }

  async updatePreferences(
    chatId: string,
    dto: UpdateChatPreferencesDto,
    user: AuthenticatedUser,
  ) {
    await this.getMember(chatId, user.id);

    await this.prisma.mIEMBROS_CHAT.update({
      where: {
        chat_id_usuario_id: {
          chat_id: chatId,
          usuario_id: user.id,
        },
      },
      data: {
        ...(dto.fijado !== undefined ? { fijado: dto.fijado } : {}),
        ...(dto.archivado !== undefined
          ? { archivado: dto.archivado }
          : {}),
        ...(dto.eliminado !== undefined
          ? { eliminado: dto.eliminado }
          : {}),
      },
    });

    return this.findOne(chatId, user);
  }

  private async getChat(chatId: string) {
    const chat = await this.prisma.cHATS.findUnique({
      where: { id: chatId },
      select: { id: true, tipo: true },
    });

    if (!chat) {
      throw new NotFoundException("Chat no encontrado");
    }

    return chat;
  }

  private async getGroupForAdmin(chatId: string, userId: string) {
    const chat = await this.getChat(chatId);

    if (chat.tipo !== "grupal") {
      throw new BadRequestException(
        "Solo los chats grupales permiten esta operación",
      );
    }

    const miembro = await this.getMember(chatId, userId);

    if (miembro.rol !== "administrador") {
      throw new ForbiddenException(
        "Solo un administrador del grupo puede realizar esta acción",
      );
    }

    return chat;
  }

  private async getMember(chatId: string, usuarioId: string) {
    const miembro = await this.prisma.mIEMBROS_CHAT.findUnique({
      where: {
        chat_id_usuario_id: { chat_id: chatId, usuario_id: usuarioId },
      },
    });

    if (!miembro) {
      throw new NotFoundException("El usuario no pertenece al chat");
    }

    return miembro;
  }

  private async ensureAnotherAdmin(chatId: string, usuarioId: string) {
    const admins = await this.prisma.mIEMBROS_CHAT.count({
      where: {
        chat_id: chatId,
        rol: "administrador",
        usuario_id: { not: usuarioId },
      },
    });

    if (admins === 0) {
      throw new BadRequestException(
        "El grupo debe conservar al menos un administrador",
      );
    }
  }

  private async ensureUser(usuarioId: string) {
    const usuario = await this.prisma.uSUARIOS.findUnique({
      where: { id: usuarioId },
      select: { id: true, estado: true },
    });

    if (!usuario || usuario.estado !== "activo") {
      throw new BadRequestException(
        "El usuario indicado no existe o está inactivo",
      );
    }

    return usuario;
  }

  private async ensureUsers(usuarioIds: string[]) {
    const usuarios = await this.prisma.uSUARIOS.findMany({
      where: { id: { in: usuarioIds }, estado: "activo" },
      select: { id: true },
    });

    if (usuarios.length !== usuarioIds.length) {
      throw new BadRequestException(
        "Uno o más usuarios no existen o están inactivos",
      );
    }
  }

  private async ensureNotBlocked(userId: string, otroId: string) {
    const bloqueo = await this.prisma.bLOQUEOS.findFirst({
      where: {
        OR: [
          { bloqueador_id: userId, bloqueado_id: otroId },
          { bloqueador_id: otroId, bloqueado_id: userId },
        ],
      },
      select: { bloqueador_id: true },
    });

    if (bloqueo) {
      throw new ForbiddenException(
        "No puedes interactuar con este usuario",
      );
    }
  }

  private async ensureNotBlockedMany(userId: string, otros: string[]) {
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
        "No puedes interactuar con uno de los usuarios indicados",
      );
    }
  }

  private async mapChat(chat: any, userId: string) {
    const miMembresia = chat.MIEMBROS_CHAT.find(
      (miembro: any) => miembro.usuario_id === userId,
    );
    const ultimoMensaje = chat.MENSAJES?.[0] ?? null;

    return {
      id: chat.id,
      tipo: chat.tipo,
      nombre: chat.nombre,
      creador_id: chat.creador_id,
      creado_en: chat.creado_en,
      fijado: miMembresia?.fijado ?? false,
      archivado: miMembresia?.archivado ?? false,
      eliminado: miMembresia?.eliminado ?? false,
      mi_rol: miMembresia?.rol ?? null,
      miembros: chat.MIEMBROS_CHAT.map((miembro: any) => ({
        ...this.mapMemberUser(miembro),
        rol: miembro.rol,
        unido_en: miembro.unido_en,
      })),
      ultimo_mensaje: ultimoMensaje
        ? await mapMessage(ultimoMensaje, this.storage)
        : null,
    };
  }

  private mapMemberUser(miembro: any) {
    const usuario = miembro.USUARIOS;

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      avatar_url: usuario.PERFILES?.avatar_url ?? null,
    };
  }
}
