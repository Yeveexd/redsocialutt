// apps/web/src/app/chats/types.ts

export interface Miembro {
    id: string;
    nombre: string;
    apellidos: string;
    avatar_url: string | null;
    rol: string;
    unido_en: string;
}

export interface Mensaje {
    id: string;
    contenido: string;
    enviado_en: string;
    remitente_id: string;
    tipo?: string;
}

export interface Chat {
    // Campos del backend
    id: string;
    tipo: string;
    nombre: string | null;
    creador_id: string;
    creado_en: string;
    fijado: boolean;
    archivado: boolean;
    eliminado: boolean;
    mi_rol: string;
    miembros: Miembro[];
    ultimo_mensaje: Mensaje | null;

    nombreMostrar: string;
    avatarMostrar: string | null;
    otroUsuarioId: string;
    ultimoMensajeTexto: string;
    horaUltimoMensaje: string;
    noLeidos: number;
    mensajes: Mensaje[];
}

export interface UsuarioActual {
    id: string;
    nombre: string;
    iniciales: string;
}