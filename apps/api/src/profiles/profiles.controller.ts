import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Param,
    Post,
    Put,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Controller("profiles")
export class ProfilesController {
    constructor(private readonly prisma: PrismaService) { }

    // GET /profiles/:userId
    @Get(":userId")
    async findOne(@Param("userId") userId: string) {
        const perfil = await this.prisma.pERFILES.findUnique({
            where: { usuario_id: userId },
            include: {
                USUARIOS: true,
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

    // POST /profiles (crear perfil después del registro)
    @Post()
    async create(
        @Body()
        body: {
            usuario_id: string;
            matricula: string;
            carrera_id?: number;
            cuatrimestre?: number;
            biografia?: string;
            avatar_url?: string;
            color_fondo_perfil?: string;
            perfil_privado?: boolean;
        }
    ) {
        if (!body.usuario_id?.trim() || !body.matricula?.trim()) {
            throw new BadRequestException("usuario_id y matricula son obligatorios");
        }

        // Verificar que el usuario existe
        const usuario = await this.prisma.uSUARIOS.findUnique({
            where: { id: body.usuario_id },
        });

        if (!usuario) {
            throw new BadRequestException("El usuario no existe");
        }

        // Verificar que no tenga perfil ya
        const existe = await this.prisma.pERFILES.findUnique({
            where: { usuario_id: body.usuario_id },
        });

        if (existe) {
            throw new BadRequestException("El usuario ya tiene un perfil");
        }

        return this.prisma.pERFILES.create({
            data: {
                usuario_id: body.usuario_id,
                matricula: body.matricula.trim(),
                carrera_id: body.carrera_id ? Number(body.carrera_id) : undefined,
                cuatrimestre: body.cuatrimestre ? Number(body.cuatrimestre) : undefined,
                biografia: body.biografia?.trim() || undefined,
                avatar_url: body.avatar_url?.trim() || undefined,
                color_fondo_perfil: body.color_fondo_perfil?.trim() || undefined,
                perfil_privado: body.perfil_privado === true,
            },
            include: {
                USUARIOS: true,
            },
        });
    }

    // PUT /profiles/:userId
    @Put(":userId")
    async update(
        @Param("userId") userId: string,
        @Body()
        body: {
            matricula?: string;
            carrera_id?: number;
            cuatrimestre?: number;
            biografia?: string;
            avatar_url?: string;
            color_fondo_perfil?: string;
            perfil_privado?: boolean;
        }
    ) {
        const perfil = await this.prisma.pERFILES.findUnique({
            where: { usuario_id: userId },
        });

        if (!perfil) {
            throw new BadRequestException("Perfil no encontrado");
        }

        // Solo se copian los campos editables (antes se pasaba el body tal cual)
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
