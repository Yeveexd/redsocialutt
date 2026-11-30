export interface Mensaje {
    id: string;
    texto: string;
    hora: string;
    esPropio: boolean;
    estado?: "enviado" | "entregado" | "leido";
}

export interface Chat {
    id: string;
    usuarioId: string;
    nombre: string;
    username: string;
    ultimoMensaje: string;
    horaUltimoMensaje: string;
    noLeidos: number;
    enLinea: boolean;
    mensajes: Mensaje[];
}

export interface UsuarioActual {
    nombre: string;
    iniciales: string;
}