"use client";

import { useState, useEffect, useRef } from "react";
import { remitenteDe, type Chat, type Mensaje } from "../types";
import { getSocket } from "@/lib/socket";
import ReportModal from "@/components/ReportModal";

interface Props {
  chat: Chat;
  onVolver: () => void;
  onMensajeRecibido: (chatId: string, mensaje: any) => void;
}

export default function ChatWindow({
  chat,
  onVolver,
  onMensajeRecibido,
}: Props) {
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const getRealUserId = (): string => {
    if (typeof window === "undefined") return "";
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).id : "";
  };

  useEffect(() => {
    const socket = getSocket();

    socket.emit("chat:unirse", { chat_id: chat.id });

    socket.on("chat:mensaje", (mensaje: any) => {
      console.log("Mensaje recibido:", mensaje);
      if (mensaje.chat_id === chat.id) {
        onMensajeRecibido(chat.id, mensaje);
      }
    });

    socket.on("chat:escribiendo", (data: any) => {
      if (data.chat_id === chat.id && data.usuario_id !== getRealUserId()) {
        setEscribiendo(true);
        setTimeout(() => setEscribiendo(false), 3000);
      }
    });

    socket.on("chat:actualizado", (data: any) => {
      console.log("Chat actualizado:", data);
    });

    return () => {
      socket.emit("chat:salir", { chat_id: chat.id });
      socket.off("chat:mensaje");
      socket.off("chat:escribiendo");
      socket.off("chat:actualizado");
    };
  }, [chat.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [chat.mensajes]);

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    const socket = getSocket();

    socket.emit("chat:mensaje", {
      chat_id: chat.id,
      contenido: nuevoMensaje.trim(),
    });

    setNuevoMensaje("");
  };

  const handleTyping = () => {
    const socket = getSocket();
    socket.emit("chat:escribiendo", { chat_id: chat.id });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
    }, 2000);
  };

  const iniciales = chat.nombreMostrar
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col h-full w-full bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onVolver}
          className="md:hidden text-gray-700 hover:text-gray-900"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div className="relative shrink-0">
          {chat.avatarMostrar ? (
            <img
              src={chat.avatarMostrar}
              alt={chat.nombreMostrar}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#1B4D3E] flex items-center justify-center text-white font-bold text-sm">
              {iniciales}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">
            {chat.nombreMostrar}
          </p>
          <p className="text-xs text-gray-500">
            {escribiendo ? (
              <span className="text-[#1B4D3E] italic">Escribiendo...</span>
            ) : (
              "En línea"
            )}
          </p>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition"
            aria-label="Opciones de conversación"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
              />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setReportOpen(true);
                }}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
              >
                Reportar conversación
              </button>
            </div>
          )}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 bg-[#EFEAE2]/60">
        {chat.mensajes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No hay mensajes aún. ¡Inicia la conversación!
          </div>
        ) : (
          chat.mensajes.map((m: Mensaje, idx: number) => {
            const miId = getRealUserId();
            const autor = remitenteDe(m);
            const esPropio = autor === miId;
            // Agrupar mensajes seguidos del mismo autor (como WhatsApp)
            const anterior = idx > 0 ? chat.mensajes[idx - 1] : null;
            const mismoAutorQueAntes = !!anterior && remitenteDe(anterior) === autor;
            return (
              <div
                key={m.id}
                className={`flex items-end gap-2 ${esPropio ? "justify-end" : "justify-start"} ${
                  mismoAutorQueAntes ? "mt-0.5" : "mt-3"
                } ${esPropio ? "animate-msg-out" : "animate-msg-in"}`}
              >
                <div
                  className={`relative max-w-[75%] sm:max-w-[65%] px-3 py-1.5 text-sm shadow-sm rounded-2xl ${
                    esPropio
                      ? `bg-[#1B4D3E] text-white ${mismoAutorQueAntes ? "" : "rounded-tr-sm"}`
                      : `bg-white text-gray-800 border border-gray-200 ${mismoAutorQueAntes ? "" : "rounded-tl-sm"}`
                  }`}
                >
                  <p className="break-words whitespace-pre-wrap pr-12">{m.contenido}</p>
                  <span
                    className={`absolute bottom-1 right-2.5 text-[10px] ${
                      esPropio ? "text-white/60" : "text-gray-400"
                    }`}
                  >
                    {new Date(m.enviado_en).toLocaleTimeString("es-MX", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {escribiendo && (
          <div className="flex justify-start mb-2">
            <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2 text-sm text-gray-500">
              <span className="flex gap-1">
                <span
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></span>
                <span
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></span>
                <span
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></span>
              </span>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={handleEnviar}
        className="bg-white border-t border-gray-200 p-3 flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Escribe un mensaje..."
          value={nuevoMensaje}
          onChange={(e) => {
            setNuevoMensaje(e.target.value);
            handleTyping();
          }}
          className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
        />

        <button
          type="submit"
          disabled={!nuevoMensaje.trim()}
          className="bg-[#1B4D3E] text-white rounded-full w-9 h-9 flex items-center justify-center hover:bg-[#143d31] transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      </form>

      {reportOpen && (
        <ReportModal
          tipo="conversacion"
          objetivoId={chat.id}
          subtitulo={chat.nombreMostrar}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
}
