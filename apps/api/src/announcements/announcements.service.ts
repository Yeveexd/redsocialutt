import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { AnnouncementsGateway } from "./announcements.gateway.js";
import {
  AnnouncementScope,
  CreateAnnouncementDto,
  QueryAnnouncementsDto,
} from "./dto/announcement.dto.js";

interface AnnouncementAudience {
  alcance: AnnouncementScope;
  carreraId?: number | null;
  cuatrimestre?: number | null;
}

const announcementInclude = {
  USUARIOS: {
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
  CARRERAS: {
    select: { id: true, nombre: true },
  },
} satisfies Prisma.AVISOSInclude;

@Injectable()
export class AnnouncementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: AnnouncementsGateway,
  ) {}

  async create(dto: CreateAnnouncementDto, user: AuthenticatedUser) {
    const carreraId = dto.alcance === "general" ? null : dto.carrera_id;
    const cuatrimestre = dto.alcance === "grado" ? dto.cuatrimestre : null;

    if (dto.alcance !== "general" && !carreraId) {
      throw new BadRequestException(
        "Debes indicar la carrera cuando el alcance no es general",
      );
    }

    if (dto.alcance === "grado" && !cuatrimestre) {
      throw new BadRequestException(
        "Debes indicar el cuatrimestre cuando el alcance es grado",
      );
    }

    if (carreraId) {
      const carrera = await this.prisma.cARRERAS.findUnique({
        where: { id: carreraId },
        select: { id: true },
      });

      if (!carrera) {
        throw new BadRequestException("La carrera indicada no existe");
      }
    }

    const aviso = await this.prisma.aVISOS.create({
      data: {
        autor_id: user.id,
        titulo: dto.titulo,
        contenido: dto.contenido,
        categoria: dto.categoria,
        urgente: dto.urgente,
        alcance: dto.alcance,
        carrera_id: carreraId ?? null,
        cuatrimestre: cuatrimestre ?? null,
      },
      include: announcementInclude,
    });

    const audience: AnnouncementAudience = {
      alcance: dto.alcance,
      carreraId,
      cuatrimestre,
    };

    if (dto.urgente) {
      await this.createUrgentNotifications(aviso.id, user.id, audience);
    }

    const mapped = this.mapAnnouncement(aviso);
    this.gateway.emitAnnouncement(mapped, audience);

    return mapped;
  }

  async findAll(query: QueryAnnouncementsDto, user: AuthenticatedUser) {
    const where: Prisma.AVISOSWhereInput = {};

    if (query.categoria) where.categoria = query.categoria;
    if (query.alcance) where.alcance = query.alcance;
    if (query.urgente !== undefined) where.urgente = query.urgente;
    if (query.carrera_id) where.carrera_id = query.carrera_id;
    if (query.cuatrimestre) where.cuatrimestre = query.cuatrimestre;

    const AND: Prisma.AVISOSWhereInput[] = [];

    if (query.busqueda?.trim()) {
      const busqueda = query.busqueda.trim();
      AND.push({
        OR: [
          { titulo: { contains: busqueda, mode: "insensitive" } },
          { contenido: { contains: busqueda, mode: "insensitive" } },
        ],
      });
    }

    const verTodos = await this.canSeeAll(user, query.incluir_todos);
    if (!verTodos) {
      AND.push(await this.visibilityFilter(user.id));
    }

    if (AND.length > 0) where.AND = AND;

    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    const [total, avisos] = await this.prisma.$transaction([
      this.prisma.aVISOS.count({ where }),
      this.prisma.aVISOS.findMany({
        where,
        include: announcementInclude,
        orderBy: { publicado_en: "desc" },
        skip: (pagina - 1) * limite,
        take: limite,
      }),
    ]);

    return {
      data: avisos.map((aviso) => this.mapAnnouncement(aviso)),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const visibility = await this.visibilityFilter(user.id);

    const aviso = await this.prisma.aVISOS.findFirst({
      where: { id, AND: [visibility] },
      include: announcementInclude,
    });

    if (!aviso) {
      throw new NotFoundException("Aviso no encontrado");
    }

    return this.mapAnnouncement(aviso);
  }

  async remove(id: string, user: AuthenticatedUser) {
    const aviso = await this.prisma.aVISOS.findUnique({
      where: { id },
      include: announcementInclude,
    });

    if (!aviso) {
      throw new NotFoundException("Aviso no encontrado");
    }

    const rol = user.rol ?? (await this.getRoleName(user.id));

    if (aviso.autor_id !== user.id && rol !== "administrador") {
      throw new ForbiddenException(
        "Solo el autor o un administrador puede eliminar el aviso",
      );
    }

    await this.prisma.$transaction([
      this.prisma.nOTIFICACIONES.updateMany({
        where: { aviso_id: id },
        data: { aviso_id: null },
      }),
      this.prisma.aVISOS.delete({ where: { id } }),
    ]);

    this.gateway.emitDeleted(
      { id: aviso.id, titulo: aviso.titulo },
      {
        alcance: aviso.alcance as AnnouncementScope,
        carreraId: aviso.carrera_id,
        cuatrimestre: aviso.cuatrimestre,
      },
    );

    return { message: "Aviso eliminado correctamente", id };
  }

  private async visibilityFilter(
    userId: string,
  ): Promise<Prisma.AVISOSWhereInput> {
    const perfil = await this.prisma.pERFILES.findUnique({
      where: { usuario_id: userId },
      select: { carrera_id: true, cuatrimestre: true },
    });

    const OR: Prisma.AVISOSWhereInput[] = [{ alcance: "general" }];

    if (perfil?.carrera_id) {
      OR.push({ alcance: "carrera", carrera_id: perfil.carrera_id });

      if (perfil.cuatrimestre) {
        OR.push({
          alcance: "grado",
          carrera_id: perfil.carrera_id,
          cuatrimestre: perfil.cuatrimestre,
        });
      }
    }

    return { OR };
  }

  private async canSeeAll(
    user: AuthenticatedUser,
    incluirTodos?: boolean,
  ): Promise<boolean> {
    if (!incluirTodos) return false;

    const rol = user.rol ?? (await this.getRoleName(user.id));

    if (rol !== "administrador") {
      throw new ForbiddenException(
        "Solo administradores pueden consultar todos los avisos",
      );
    }

    return true;
  }

  private async getRoleName(userId: string): Promise<string | undefined> {
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { id: userId },
      select: { ROLES: { select: { nombre: true } } },
    });

    return user?.ROLES.nombre;
  }

  private async createUrgentNotifications(
    avisoId: string,
    autorId: string,
    audience: AnnouncementAudience,
  ) {
    const where: Prisma.USUARIOSWhereInput = {
      estado: "activo",
      id: { not: autorId },
    };

    if (audience.alcance === "carrera") {
      where.PERFILES = {
        is: { carrera_id: audience.carreraId ?? undefined },
      };
    }

    if (audience.alcance === "grado") {
      where.PERFILES = {
        is: {
          carrera_id: audience.carreraId ?? undefined,
          cuatrimestre: audience.cuatrimestre ?? undefined,
        },
      };
    }

    const destinatarios = await this.prisma.uSUARIOS.findMany({
      where,
      select: { id: true },
    });

    if (destinatarios.length === 0) return;

    await this.prisma.nOTIFICACIONES.createMany({
      data: destinatarios.map((destinatario) => ({
        usuario_id: destinatario.id,
        actor_id: autorId,
        tipo: "aviso",
        aviso_id: avisoId,
      })),
    });
  }

  private mapAnnouncement(aviso: any) {
    return {
      id: aviso.id,
      titulo: aviso.titulo,
      contenido: aviso.contenido,
      categoria: aviso.categoria,
      urgente: aviso.urgente,
      alcance: aviso.alcance,
      carrera_id: aviso.carrera_id,
      cuatrimestre: aviso.cuatrimestre,
      publicado_en: aviso.publicado_en,
      autor: {
        id: aviso.USUARIOS.id,
        nombre: aviso.USUARIOS.nombre,
        apellidos: aviso.USUARIOS.apellidos,
        correo_institucional: aviso.USUARIOS.correo_institucional,
        avatar_url: aviso.USUARIOS.PERFILES?.avatar_url ?? null,
      },
      carrera: aviso.CARRERAS
        ? { id: aviso.CARRERAS.id, nombre: aviso.CARRERAS.nombre }
        : null,
    };
  }
}