import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  CreateSanctionDto,
  QueryUsersAdminDto,
  sanctionTypeDb,
} from "./dto/sanction.dto.js";

@Injectable()
export class SanctionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listUsers(query: QueryUsersAdminDto) {
    const where: Prisma.USUARIOSWhereInput = {};
    if (query.estado) where.estado = query.estado;

    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [
        { nombre: { contains: q, mode: "insensitive" } },
        { apellidos: { contains: q, mode: "insensitive" } },
        { correo_institucional: { contains: q, mode: "insensitive" } },
        { PERFILES: { is: { matricula: { contains: q, mode: "insensitive" } } } },
      ];
    }

    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    const [total, usuarios] = await this.prisma.$transaction([
      this.prisma.uSUARIOS.count({ where }),
      this.prisma.uSUARIOS.findMany({
        where,
        orderBy: { creado_en: "desc" },
        skip: (pagina - 1) * limite,
        take: limite,
        select: {
          id: true,
          nombre: true,
          apellidos: true,
          correo_institucional: true,
          estado: true,
          creado_en: true,
          ultimo_acceso: true,
          ROLES: { select: { nombre: true } },
          PERFILES: {
            select: {
              avatar_url: true,
              matricula: true,
              cuatrimestre: true,
              CARRERAS: { select: { nombre: true } },
            },
          },
          _count: {
            select: {
              PUBLICACIONES_PUBLICACIONES_autor_idToUSUARIOS: {
                where: { eliminada_en: null },
              },
              REPORTES_REPORTES_usuario_reportado_idToUSUARIOS: true,
              SANCIONES_SANCIONES_usuario_idToUSUARIOS: {
                where: { activa: true },
              },
            },
          },
        },
      }),
    ]);

    return {
      data: usuarios.map((u) => ({
        id: u.id,
        nombre: u.nombre,
        apellidos: u.apellidos,
        correo_institucional: u.correo_institucional,
        estado: u.estado,
        rol: u.ROLES.nombre,
        creado_en: u.creado_en,
        ultimo_acceso: u.ultimo_acceso,
        avatar_url: u.PERFILES?.avatar_url ?? null,
        matricula: u.PERFILES?.matricula ?? null,
        carrera: u.PERFILES?.CARRERAS?.nombre ?? null,
        cuatrimestre: u.PERFILES?.cuatrimestre ?? null,
        publicaciones: u._count.PUBLICACIONES_PUBLICACIONES_autor_idToUSUARIOS,
        reportes_recibidos:
          u._count.REPORTES_REPORTES_usuario_reportado_idToUSUARIOS,
        sanciones_activas: u._count.SANCIONES_SANCIONES_usuario_idToUSUARIOS,
      })),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
  }

  async create(dto: CreateSanctionDto, admin: AuthenticatedUser) {
    if (dto.usuario_id === admin.id) {
      throw new BadRequestException("No puedes sancionarte a ti mismo");
    }

    const target = await this.prisma.uSUARIOS.findUnique({
      where: { id: dto.usuario_id },
      select: { id: true, ROLES: { select: { nombre: true } } },
    });

    if (!target) {
      throw new NotFoundException("Usuario no encontrado");
    }

    if (target.ROLES.nombre === "administrador") {
      throw new BadRequestException(
        "No puedes sancionar a otro administrador",
      );
    }

    const tipo = sanctionTypeDb(dto.tipo);
    const terminaEn =
      dto.dias && tipo === "suspension_temporal"
        ? new Date(Date.now() + dto.dias * 86400 * 1000)
        : null;

    // Todo junto: si algo falla no queda la sanción a medias
    const [sancion] = await this.prisma.$transaction([
      this.prisma.sANCIONES.create({
        data: {
          usuario_id: dto.usuario_id,
          admin_id: admin.id,
          reporte_id: dto.reporte_id ?? null,
          tipo,
          motivo: dto.motivo.trim(),
          termina_en: terminaEn,
          activa: true,
        },
      }),
      ...(tipo !== "advertencia"
        ? [
            this.prisma.uSUARIOS.update({
              where: { id: dto.usuario_id },
              data: { estado: tipo === "veto_permanente" ? "vetado" : "suspendido" },
            }),
          ]
        : []),
      ...(dto.reporte_id
        ? [
            this.prisma.rEPORTES.updateMany({
              where: { id: dto.reporte_id },
              data: {
                estado: "resuelto",
                revisado_por: admin.id,
                resuelto_en: new Date(),
              },
            }),
          ]
        : []),
    ]);

    return sancion;
  }

  async reactivateUser(userId: string) {
    const user = await this.prisma.uSUARIOS.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) throw new NotFoundException("Usuario no encontrado");

    await this.prisma.$transaction([
      this.prisma.uSUARIOS.update({
        where: { id: userId },
        data: { estado: "activo" },
      }),
      this.prisma.sANCIONES.updateMany({
        where: { usuario_id: userId, activa: true },
        data: { activa: false },
      }),
    ]);

    return { id: userId, estado: "activo" };
  }
}
