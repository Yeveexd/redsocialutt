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
    /** Algunos endpoints mandan remitente_id; los de mensajes mandan remitente.id */
    remitente_id?: string;
    remitente?: { id: string; nombre: string; apellidos: string; avatar_url: string | null } | null;
    tipo?: string;
}

/** Id de quien envió el mensaje, venga en el formato que venga. */
export const remitenteDe = (m: Mensaje) => m.remitente_id ?? m.remitente?.id ?? "";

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