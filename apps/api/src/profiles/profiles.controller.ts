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
                perfil_privado: false,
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

        return this.prisma.pERFILES.update({
            where: { usuario_id: userId },
            data: body,
        });
    }
}
