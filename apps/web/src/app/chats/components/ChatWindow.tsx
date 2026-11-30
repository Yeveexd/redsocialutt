"use client";

import { useState, useEffect, useRef } from "react";
import type { Chat, Mensaje } from "../types";
import MessageBubble from "./MessageBubble";

interface Props {
  chat: Chat;
  onVolver: () => void;
}

export default function ChatWindow({ chat, onVolver }: Props) {
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.log("Chat seleccionado:", chat.nombre);
    console.log("Mensajes recibidos:", chat.mensajes);
    setMensajes(chat.mensajes || []);
  }, [chat.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [mensajes]);

  const handleEnviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    const mensaje: Mensaje = {
      id: `m-${Date.now()}`,
      texto: nuevoMensaje.trim(),
      hora: new Date().toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      esPropio: true,
      estado: "enviado",
    };

    setMensajes((prev) => [...prev, mensaje]);
    setNuevoMensaje("");

    setTimeout(() => {
      const respuesta: Mensaje = {
        id: `m-${Date.now()}-r`,
        texto: "👍",
        hora: new Date().toLocaleTimeString("es-MX", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        esPropio: false,
      };
      setMensajes((prev) => [...prev, respuesta]);
    }, 1500);
  };

  const iniciales = chat.nombre
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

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
          <div className="w-10 h-10 rounded-full bg-[#1B4D3E] flex items-center justify-center text-white font-bold text-sm">
            {iniciales}
          </div>
          {chat.enLinea && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">
            {chat.nombre}
          </p>
          <p className="text-xs text-gray-500">
            {chat.enLinea ? (
              <span className="text-green-600">En línea</span>
            ) : (
              `@${chat.username}`
            )}
          </p>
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

      {/* Área de mensajes */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        {mensajes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No hay mensajes aún. ¡Inicia la conversación!
          </div>
        ) : (
          mensajes.map((m) => <MessageBubble key={m.id} mensaje={m} />)
        )}
      </div>

      {/* Input de mensaje */}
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
