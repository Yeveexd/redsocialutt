import {
    BadRequestException,
    Body,
    Controller,
    ForbiddenException,
    Get,
    Param,
    Post,
    Put,
    UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { PrismaService } from "../prisma/prisma.service.js";

/** Datos del usuario que se pueden mostrar (nunca password_hash ni estado). */
const USUARIO_PUBLICO = {
    select: {
        id: true,
        nombre: true,
        apellidos: true,
        correo_institucional: true,
        rol_id: true,
    },
} as const;

type DatosPerfil = {
    matricula?: string;
    carrera_id?: number;
    cuatrimestre?: number;
    biografia?: string;
    avatar_url?: string;
    color_fondo_perfil?: string;
    perfil_privado?: boolean;
};

@Controller("profiles")
export class ProfilesController {
    constructor(private readonly prisma: PrismaService) { }

    // GET /profiles/:userId
    @Get(":userId")
    async findOne(@Param("userId") userId: string) {
        const perfil = await this.prisma.pERFILES.findUnique({
            where: { usuario_id: userId },
            include: {
                USUARIOS: USUARIO_PUBLICO,
                CARRERAS: true,
            },
        });

        if (!perfil) {
            throw new BadRequestException("Perfil no encontrado");
        }

        // Unir datos de USUARIOS + PERFILES en un solo objeto
        return {
            ...perfil,
            nombre: perfil.USUARIOS.nombre,
            apellidos: perfil.USUARIOS.apellidos,
            correo_institucional: perfil.USUARIOS.correo_institucional,
            rol_id: perfil.USUARIOS.rol_id,
        };
    }

    // POST /profiles (crear el perfil del usuario con sesión, después del registro)
    @Post()
    @UseGuards(JwtAuthGuard)
    async create(
        @CurrentUser() user: AuthenticatedUser,
        @Body() body: DatosPerfil,
    ) {
        if (!body.matricula?.trim()) {
            throw new BadRequestException("La matrícula es obligatoria");
        }

        // Verificar que no tenga perfil ya
        const existe = await this.prisma.pERFILES.findUnique({
            where: { usuario_id: user.id },
        });

        if (existe) {
            throw new BadRequestException("El usuario ya tiene un perfil");
        }

        return this.prisma.pERFILES.create({
            data: {
                usuario_id: user.id,
                matricula: body.matricula.trim(),
                carrera_id: body.carrera_id ? Number(body.carrera_id) : undefined,
                cuatrimestre: body.cuatrimestre ? Number(body.cuatrimestre) : undefined,
                biografia: body.biografia?.trim() || undefined,
                avatar_url: body.avatar_url?.trim() || undefined,
                color_fondo_perfil: body.color_fondo_perfil?.trim() || undefined,
                perfil_privado: body.perfil_privado === true,
            },
            include: {
                USUARIOS: USUARIO_PUBLICO,
            },
        });
    }

    // PUT /profiles/:userId (solo el propio perfil)
    @Put(":userId")
    @UseGuards(JwtAuthGuard)
    async update(
        @CurrentUser() user: AuthenticatedUser,
        @Param("userId") userId: string,
        @Body() body: DatosPerfil,
    ) {
        if (userId !== user.id) {
            throw new ForbiddenException("Solo puedes editar tu propio perfil");
        }

        const perfil = await this.prisma.pERFILES.findUnique({
            where: { usuario_id: userId },
        });

        if (!perfil) {
            throw new BadRequestException("Perfil no encontrado");
        }

        // Solo se copian los campos editables
        const data: Record<string, unknown> = {};
        if (body.matricula !== undefined) data.matricula = body.matricula.trim();
        if (body.carrera_id !== undefined) data.carrera_id = Number(body.carrera_id);
        if (body.cuatrimestre !== undefined) data.cuatrimestre = Number(body.cuatrimestre);
        if (body.biografia !== undefined) data.biografia = body.biografia.trim() || null;
        if (body.avatar_url !== undefined) data.avatar_url = body.avatar_url.trim() || null;
        if (body.color_fondo_perfil !== undefined) data.color_fondo_perfil = body.color_fondo_perfil;
        if (body.perfil_privado !== undefined) data.perfil_privado = body.perfil_privado === true;

        return this.prisma.pERFILES.update({
            where: { usuario_id: userId },
            data,
        });
    }
}
