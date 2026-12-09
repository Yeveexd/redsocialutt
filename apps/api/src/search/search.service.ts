import { Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { SearchUsersDto } from "./dto/search.dto.js";

const userSearchSelect = {
  id: true,
  nombre: true,
  apellidos: true,
  PERFILES: {
    select: {
      matricula: true,
      carrera_id: true,
      cuatrimestre: true,
      biografia: true,
      avatar_url: true,
      perfil_privado: true,
      CARRERAS: {
        select: { id: true, nombre: true },
      },
    },
  },
} satisfies Prisma.USUARIOSSelect;

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchUsers(query: SearchUsersDto, user: AuthenticatedUser) {
    const q = query.q?.trim();
    const pagina = query.pagina ?? 1;
    const limite = query.limite ?? 20;

    // Los perfiles privados también aparecen (para poder enviarles solicitud),
    // pero no se expone su biografía.
    const perfilBase: Prisma.PERFILESWhereInput = {};

    if (query.carrera_id) {
      perfilBase.carrera_id = query.carrera_id;
    }

    if (query.cuatrimestre) {
      perfilBase.cuatrimestre = query.cuatrimestre;
    }

    const bloqueados = await this.getBlockedUserIds(user.id);
    const excluidos = [...bloqueados, user.id];

    const where: Prisma.USUARIOSWhereInput = {
      estado: "activo",
      id: { notIn: excluidos },
      PERFILES: { is: perfilBase },
    };

    if (q) {
      where.OR = [
        { nombre: { contains: q, mode: "insensitive" } },
        { apellidos: { contains: q, mode: "insensitive" } },
        { correo_institucional: { contains: q, mode: "insensitive" } },
        {
          PERFILES: {
            is: {
              ...perfilBase,
              OR: [
                {
                  perfil_privado: false,
                  biografia: { contains: q, mode: "insensitive" },
                },
                { matricula: { contains: q, mode: "insensitive" } },
                {
                  CARRERAS: {
                    is: { nombre: { contains: q, mode: "insensitive" } },
                  },
                },
              ],
            },
          },
        },
      ];
    }

    const [total, usuarios] = await this.prisma.$transaction([
      this.prisma.uSUARIOS.count({ where }),
      this.prisma.uSUARIOS.findMany({
        where,
        select: userSearchSelect,
        orderBy: [{ nombre: "asc" }, { apellidos: "asc" }],
        skip: (pagina - 1) * limite,
        take: limite,
      }),
    ]);

    return {
      data: usuarios.map((usuario) => ({
        id: usuario.id,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        matricula: usuario.PERFILES?.matricula ?? null,
        carrera_id: usuario.PERFILES?.carrera_id ?? null,
        carrera: usuario.PERFILES?.CARRERAS
          ? {
              id: usuario.PERFILES.CARRERAS.id,
              nombre: usuario.PERFILES.CARRERAS.nombre,
            }
          : null,
        cuatrimestre: usuario.PERFILES?.cuatrimestre ?? null,
        biografia: usuario.PERFILES?.perfil_privado
          ? null
          : (usuario.PERFILES?.biografia ?? null),
        avatar_url: usuario.PERFILES?.avatar_url ?? null,
        perfil_privado: usuario.PERFILES?.perfil_privado ?? false,
      })),
      meta: {
        pagina,
        limite,
        total,
        total_paginas: Math.ceil(total / limite),
      },
    };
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
}
