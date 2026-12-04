"use client";

import { useState, useEffect, useRef } from "react";
import type { Chat, Mensaje } from "../types";

interface Props {
  chat: Chat;
  onVolver: () => void;
  onEnviarMensaje: (chatId: string, texto: string) => void;
}

export default function ChatWindow({ chat, onVolver, onEnviarMensaje }: Props) {
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const getRealUserId = (): string => {
    if (typeof window === "undefined") return "";
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).id : "";
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.mensajes]);

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    // Llamar al callback del padre (que actualiza el estado global)
    onEnviarMensaje(chat.id, nuevoMensaje.trim());
    setNuevoMensaje("");
  };

  const iniciales = chat.nombreMostrar
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col h-full w-full bg-gray-50">
      {/* Header */}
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
          <p className="text-xs text-gray-500">En línea</p>
        </div>

        <button className="text-gray-500 hover:text-gray-700">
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
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        {chat.mensajes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No hay mensajes aún. ¡Inicia la conversación!
          </div>
        ) : (
          chat.mensajes.map((m: Mensaje) => {
            const esPropio = m.remitente_id === getRealUserId();
            return (
              <div
                key={m.id}
                className={`flex ${esPropio ? "justify-end" : "justify-start"} mb-2`}
              >
                <div
                  className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm ${
                    esPropio
                      ? "bg-[#1B4D3E] text-white rounded-br-sm"
                      : "bg-white text-gray-800 rounded-bl-sm border border-gray-200"
                  }`}
                >
                  <p className="break-words whitespace-pre-wrap">
                    {m.contenido}
                  </p>
                  <div
                    className={`flex items-center gap-1 mt-1 ${esPropio ? "justify-end" : ""}`}
                  >
                    <span
                      className={`text-[10px] ${esPropio ? "text-white/60" : "text-gray-400"}`}
                    >
                      {new Date(m.enviado_en).toLocaleTimeString("es-MX", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleEnviar}
        className="bg-white border-t border-gray-200 p-3 flex items-center gap-2"
      >
        <button type="button" className="text-gray-500 hover:text-gray-700 p-1">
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
              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
            />
          </svg>
        </button>

        <input
          type="text"
          placeholder="Escribe un mensaje..."
          value={nuevoMensaje}
          onChange={(e) => setNuevoMensaje(e.target.value)}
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
    </div>
  );
}
