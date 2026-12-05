import { io, Socket } from "socket.io-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

let socket: Socket | null = null;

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

        socket.on("chats:conectado", (data: any) => {
            console.log("Conectado como usuario:", data.usuario_id);
        });

        socket.on("chats:error", (data: any) => {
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
