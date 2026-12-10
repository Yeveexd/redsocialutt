import { io, Socket } from "socket.io-client";

import { API_URL } from "./api";

let socket: Socket | null = null;
let announcementsSocket: Socket | null = null;

export const getSocket = (): Socket => {
    if (!socket) {
        socket = io(`${API_URL}/chats`, {
            auth: {
                token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
            },
            transports: ["websocket", "polling"],
        });

        socket.on("connect", () => {
            console.log("WebSocket conectado:", socket?.id);
        });

        socket.on("disconnect", () => {
            console.log("WebSocket desconectado");
        });

        socket.on("connect_error", (err) => {
            console.error("Error de WebSocket:", err.message);
        });

        socket.on("chats:conectado", (data: { usuario_id: string }) => {
            console.log("Conectado como usuario:", data.usuario_id);
        });

        socket.on("chats:error", (data: { message: string }) => {
            console.error("Error de chats:", data.message);
        });
    }

    return socket;
};

export const disconnectSocket = (): void => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const getAnnouncementsSocket = (): Socket => {
    if (!announcementsSocket) {
        announcementsSocket = io(`${API_URL}/announcements`, {
            auth: {
                token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
            },
            transports: ["websocket", "polling"],
        });
    }
    return announcementsSocket;
};

export const disconnectAnnouncementsSocket = (): void => {
    if (announcementsSocket) {
        announcementsSocket.disconnect();
        announcementsSocket = null;
    }
};
