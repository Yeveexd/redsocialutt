import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { areBlocked } from "../common/utils/blocks.util.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { PrismaService } from "../prisma/prisma.service.js";

export type FriendshipStatus = "ninguna" | "enviada" | "recibida" | "amigos";

const perfilSelect = {
  id: true,
  usuario_id: true,
  avatar_url: true,
  cuatrimestre: true,
  CARRERAS: { select: { nombre: true } },
  USUARIOS: {
    select: {
      id: true,
      nombre: true,
      apellidos: true,
      correo_institucional: true,
    },
  },
} as const;

const amistadInclude = {
  PERFILES_AMISTADES_solicitante_idToPERFILES: { select: perfilSelect },
  PERFILES_AMISTADES_receptor_idToPERFILES: { select: perfilSelect },
} as const;

@Injectable()
export class FriendshipsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Envía una solicitud. Si el otro usuario ya me había enviado una, se acepta. */
  async send(targetUserId: string, user: AuthenticatedUser) {
    if (targetUserId === user.id) {
      throw new BadRequestException("No puedes enviarte una solicitud a ti mismo");
    }

    const target = await this.prisma.uSUARIOS.findFirst({
      where: { id: targetUserId, estado: "activo" },
      select: { id: true },
    });
    if (!target) throw new NotFoundException("Usuario no encontrado");

    if (await areBlocked(this.prisma, user.id, targetUserId)) {
      throw new ForbiddenException("No puedes enviar una solicitud a este usuario");
    }

    const yo = await this.profileId(user.id, "Completa tu perfil antes de agregar amigos");
    const otro = await this.profileId(targetUserId, "Este usuario aún no completa su perfil");

    const existente = await this.findBetween(yo, otro);

    if (existente) {
      if (existente.estado === "aceptada") {
        throw new ConflictException("Ya son amigos");
      }
      if (existente.estado === "pendiente") {
        if (existente.solicitante_id === yo) {
          throw new ConflictException("Ya enviaste una solicitud a este usuario");
        }
        // El otro ya me la había enviado: la acepto
        return this.respond(existente.id, "aceptada", user);
      }
      // Rechazada anteriormente: se reutiliza el registro como nueva solicitud
      const actualizada = await this.prisma.aMISTADES.update({
        where: { id: existente.id },
        data: {
          solicitante_id: yo,
          receptor_id: otro,
          estado: "pendiente",
          creado_en: new Date(),
          respondido_en: null,
        },
        include: amistadInclude,
      });
      await this.notifyRequest(targetUserId, user.id);
      return this.map(actualizada, user.id);
    }

    const creada = await this.prisma.aMISTADES.create({
      data: { solicitante_id: yo, receptor_id: otro, estado: "pendiente" },
      include: amistadInclude,
    });
    await this.notifyRequest(targetUserId, user.id);
    return this.map(creada, user.id);
  }

  async accept(id: string, user: AuthenticatedUser) {
    return this.respond(id, "aceptada", user);
  }

  async reject(id: string, user: AuthenticatedUser) {
    return this.respond(id, "rechazada", user);
  }

  /** Cancela una solicitud enviada o elimina una amistad. */
  async remove(id: string, user: AuthenticatedUser) {
    const yo = await this.profileId(user.id);
    const amistad = await this.prisma.aMISTADES.findUnique({ where: { id } });

    if (!amistad || (amistad.solicitante_id !== yo && amistad.receptor_id !== yo)) {
      throw new NotFoundException("Solicitud no encontrada");
    }

    await this.prisma.aMISTADES.delete({ where: { id } });
    return { message: "Amistad eliminada", id };
  }

  async friends(userId: string) {
    const perfil = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: userId },
      select: { id: true },
    });
    if (!perfil) return { data: [], total: 0 };

    const amistades = await this.prisma.aMISTADES.findMany({
      where: {
        estado: "aceptada",
        OR: [{ solicitante_id: perfil.id }, { receptor_id: perfil.id }],
      },
      include: amistadInclude,
      orderBy: { respondido_en: "desc" },
    });

    const data = amistades.map((a) => ({
      solicitud_id: a.id,
      desde: a.respondido_en,
      usuario: this.mapPerfil(
        a.solicitante_id === perfil.id
          ? a.PERFILES_AMISTADES_receptor_idToPERFILES
          : a.PERFILES_AMISTADES_solicitante_idToPERFILES,
      ),
    }));

    return { data, total: data.length };
  }

  async received(user: AuthenticatedUser) {
    const yo = await this.optionalProfileId(user.id);
    if (!yo) return { data: [], total: 0 };

    const solicitudes = await this.prisma.aMISTADES.findMany({
      where: { receptor_id: yo, estado: "pendiente" },
      include: amistadInclude,
      orderBy: { creado_en: "desc" },
    });
    const data = solicitudes.map((s) => this.map(s, user.id));
    return { data, total: data.length };
  }

  async sent(user: AuthenticatedUser) {
    const yo = await this.optionalProfileId(user.id);
    if (!yo) return { data: [], total: 0 };

    const solicitudes = await this.prisma.aMISTADES.findMany({
      where: { solicitante_id: yo, estado: "pendiente" },
      include: amistadInclude,
      orderBy: { creado_en: "desc" },
    });
    const data = solicitudes.map((s) => this.map(s, user.id));
    return { data, total: data.length };
  }

  async status(targetUserId: string, user: AuthenticatedUser) {
    const [yo, otro] = await Promise.all([
      this.optionalProfileId(user.id),
      this.optionalProfileId(targetUserId),
    ]);

    let estado: FriendshipStatus = "ninguna";
    let solicitudId: string | null = null;

    if (yo && otro && yo !== otro) {
      const amistad = await this.findBetween(yo, otro);
      if (amistad?.estado === "aceptada") {
        estado = "amigos";
        solicitudId = amistad.id;
      } else if (amistad?.estado === "pendiente") {
        estado = amistad.solicitante_id === yo ? "enviada" : "recibida";
        solicitudId = amistad.id;
      }
    }

    return {
      usuario_id: targetUserId,
      estado,
      solicitud_id: solicitudId,
      puede_enviar: !!yo && !!otro && yo !== otro,
    };
  }

  private async respond(
    id: string,
    estado: "aceptada" | "rechazada",
    user: AuthenticatedUser,
  ) {
    const yo = await this.profileId(user.id);
    const amistad = await this.prisma.aMISTADES.findUnique({ where: { id } });

    if (!amistad || amistad.receptor_id !== yo) {
      throw new NotFoundException("Solicitud no encontrada");
    }
    if (amistad.estado !== "pendiente") {
      throw new ConflictException("La solicitud ya fue respondida");
    }

    const actualizada = await this.prisma.aMISTADES.update({
      where: { id },
      data: { estado, respondido_en: new Date() },
      include: amistadInclude,
    });
    return this.map(actualizada, user.id);
  }

  private async notifyRequest(receptorUserId: string, actorId: string) {
    await this.notifications.notify({
      usuarioId: receptorUserId,
      actorId,
      tipo: "solicitud_amistad",
    });
  }

  private findBetween(a: string, b: string) {
    return this.prisma.aMISTADES.findFirst({
      where: {
        OR: [
          { solicitante_id: a, receptor_id: b },
          { solicitante_id: b, receptor_id: a },
        ],
      },
      orderBy: { creado_en: "desc" },
    });
  }

  private async optionalProfileId(userId: string) {
    const perfil = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: userId },
      select: { id: true },
    });
    return perfil?.id ?? null;
  }

  private async profileId(userId: string, message = "Perfil no encontrado") {
    const id = await this.optionalProfileId(userId);
    if (!id) throw new BadRequestException(message);
    return id;
  }

  private mapPerfil(perfil: any) {
    return {
      id: perfil.USUARIOS.id,
      nombre: perfil.USUARIOS.nombre,
      apellidos: perfil.USUARIOS.apellidos,
      correo_institucional: perfil.USUARIOS.correo_institucional,
      avatar_url: perfil.avatar_url ?? null,
      cuatrimestre: perfil.cuatrimestre ?? null,
      carrera: perfil.CARRERAS?.nombre ?? null,
    };
  }

  private map(amistad: any, viewerUserId: string) {
    const solicitante = this.mapPerfil(
      amistad.PERFILES_AMISTADES_solicitante_idToPERFILES,
    );
    const receptor = this.mapPerfil(
      amistad.PERFILES_AMISTADES_receptor_idToPERFILES,
    );
    return {
      id: amistad.id,
      estado: amistad.estado,
      creado_en: amistad.creado_en,
      respondido_en: amistad.respondido_en,
      solicitante,
      receptor,
      otro_usuario: solicitante.id === viewerUserId ? receptor : solicitante,
    };
  }
}
