import {
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { JwtService } from "@nestjs/jwt";
import { Server, Socket } from "socket.io";
import {
  extractBearerToken,
  JwtPayload,
} from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { AnnouncementScope } from "./dto/announcement.dto.js";

interface AnnouncementAudience {
  alcance: AnnouncementScope;
  carreraId?: number | null;
  cuatrimestre?: number | null;
}

const allowedOrigins = (process.env.ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

@WebSocketGateway({
  namespace: "/announcements",
  cors: {
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  },
})
export class AnnouncementsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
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

      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      if (!payload?.sub) throw new Error("Token inválido");

      const usuario = await this.prisma.uSUARIOS.findUnique({
        where: { id: payload.sub },
        select: {
          estado: true,
          PERFILES: {
            select: { carrera_id: true, cuatrimestre: true },
          },
        },
      });

      if (!usuario || usuario.estado !== "activo") {
        throw new Error("Usuario no autorizado");
      }

      client.data.usuarioId = payload.sub;
      await client.join(`usuario:${payload.sub}`);

      const carreraId = usuario.PERFILES?.carrera_id;
      const cuatrimestre = usuario.PERFILES?.cuatrimestre;

      if (carreraId) {
        await client.join(`carrera:${carreraId}`);

        if (cuatrimestre) {
          await client.join(
            `carrera:${carreraId}:cuatrimestre:${cuatrimestre}`,
          );
        }
      }

      client.emit("avisos:conectado", {
        usuario_id: payload.sub,
        carrera_id: carreraId ?? null,
        cuatrimestre: cuatrimestre ?? null,
      });
    } catch {
      client.emit("avisos:error", {
        message: "No autorizado para recibir avisos",
      });
      client.disconnect(true);
    }
  }

  @SubscribeMessage("avisos:ping")
  ping() {
    return { ok: true, timestamp: new Date().toISOString() };
  }

  emitAnnouncement(payload: unknown, audience: AnnouncementAudience) {
    this.emitByAudience("aviso:publicado", payload, audience);

    if (
      typeof payload === "object" &&
      payload !== null &&
      "urgente" in payload &&
      (payload as { urgente?: boolean }).urgente
    ) {
      this.emitByAudience("aviso:urgente", payload, audience);
    }
  }

  emitDeleted(payload: unknown, audience: AnnouncementAudience) {
    this.emitByAudience("aviso:eliminado", payload, audience);
  }

  private emitByAudience(
    event: string,
    payload: unknown,
    audience: AnnouncementAudience,
  ) {
    if (!this.server) return;

    if (audience.alcance === "general") {
      this.server.emit(event, payload);
      return;
    }

    if (audience.alcance === "carrera" && audience.carreraId) {
      this.server.to(`carrera:${audience.carreraId}`).emit(event, payload);
      return;
    }

    if (
      audience.alcance === "grado" &&
      audience.carreraId &&
      audience.cuatrimestre
    ) {
      this.server
        .to(
          `carrera:${audience.carreraId}:cuatrimestre:${audience.cuatrimestre}`,
        )
        .emit(event, payload);
    }
  }
}