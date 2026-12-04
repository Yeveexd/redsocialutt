import { JwtService } from "@nestjs/jwt";
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import {
  extractBearerToken,
  JwtPayload,
} from "../auth/authenticated-user.js";
import { MessagesService } from "../messages/messages.service.js";
import { PrismaService } from "../prisma/prisma.service.js";

const allowedOrigins = (process.env.ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

@WebSocketGateway({
  namespace: "/chats",
  cors: {
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  },
})
export class ChatsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly messages: MessagesService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const authToken = client.handshake.auth?.token;
      const headerToken = client.handshake.headers?.authorization;
      const token = extractBearerToken(
        typeof authToken === "string"
          ? authToken
          : typeof headerToken === "string"
            ? headerToken
            : undefined,
      );

      if (!token) throw new Error("Token requerido");

      const payload =
        await this.jwtService.verifyAsync<JwtPayload>(token);
      if (!payload?.sub) throw new Error("Token inválido");

      const usuario = await this.prisma.uSUARIOS.findUnique({
        where: { id: payload.sub },
        select: { estado: true },
      });

      if (!usuario || usuario.estado !== "activo") {
        throw new Error("Usuario no autorizado");
      }

      client.data.usuarioId = payload.sub;
      await client.join(`usuario:${payload.sub}`);

      client.emit("chats:conectado", { usuario_id: payload.sub });
    } catch {
      client.emit("chats:error", {
        message: "No autorizado para usar los chats",
      });
      client.disconnect(true);
    }
  }

  @SubscribeMessage("chat:unirse")
  async joinChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { chat_id?: string },
  ) {
    const usuarioId = this.getUserId(client);
    const chatId = payload?.chat_id;

    if (!usuarioId || !chatId) {
      return { ok: false, error: "chat_id requerido" };
    }

    try {
      await this.ensureMember(chatId, usuarioId);
      await client.join(this.room(chatId));

      return { ok: true, chat_id: chatId };
    } catch (error) {
      const message = this.errorMessage(error);
      client.emit("chat:error", { chat_id: chatId, message });
      return { ok: false, error: message };
    }
  }

  @SubscribeMessage("chat:salir")
  async leaveChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { chat_id?: string },
  ) {
    const chatId = payload?.chat_id;

    if (chatId) {
      await client.leave(this.room(chatId));
    }

    return { ok: true, chat_id: chatId ?? null };
  }

  @SubscribeMessage("chat:mensaje")
  async sendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      chat_id?: string;
      contenido?: string;
      multimedia?: unknown[];
    },
  ) {
    const usuarioId = this.getUserId(client);
    const chatId = payload?.chat_id;

    if (!usuarioId) {
      return { ok: false, error: "No autenticado" };
    }

    if (!chatId) {
      return { ok: false, error: "chat_id requerido" };
    }

    try {
      const mensaje = await this.messages.create(
        chatId,
        { id: usuarioId },
        {
          contenido: payload.contenido,
          multimedia: payload.multimedia as any,
        },
      );

      await client.join(this.room(chatId));
      this.server.to(this.room(chatId)).emit("chat:mensaje", mensaje);

      const miembros = await this.prisma.mIEMBROS_CHAT.findMany({
        where: { chat_id: chatId },
        select: { usuario_id: true },
      });

      for (const miembro of miembros) {
        this.server.to(`usuario:${miembro.usuario_id}`).emit(
          "chat:actualizado",
          {
            chat_id: chatId,
            ultimo_mensaje: mensaje,
          },
        );
      }

      return { ok: true, mensaje };
    } catch (error) {
      const message = this.errorMessage(error);
      client.emit("chat:error", { chat_id: chatId, message });
      return { ok: false, error: message };
    }
  }

  @SubscribeMessage("chat:escribiendo")
  async typing(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { chat_id?: string },
  ) {
    const usuarioId = this.getUserId(client);
    const chatId = payload?.chat_id;

    if (!usuarioId || !chatId) {
      return { ok: false };
    }

    try {
      await this.ensureMember(chatId, usuarioId);
      client.to(this.room(chatId)).emit("chat:escribiendo", {
        chat_id: chatId,
        usuario_id: usuarioId,
      });

      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  private getUserId(client: Socket): string | undefined {
    return client.data.usuarioId as string | undefined;
  }

  private room(chatId: string) {
    return `chat:${chatId}`;
  }

  private async ensureMember(chatId: string, usuarioId: string) {
    const miembro = await this.prisma.mIEMBROS_CHAT.findUnique({
      where: {
        chat_id_usuario_id: {
          chat_id: chatId,
          usuario_id: usuarioId,
        },
      },
      select: { usuario_id: true },
    });

    if (!miembro) {
      throw new Error("No perteneces a este chat");
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error
      ? error.message
      : "No se pudo procesar el mensaje";
  }
}
