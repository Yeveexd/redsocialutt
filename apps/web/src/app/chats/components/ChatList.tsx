"use client";

import { useState } from "react";
import type { Chat } from "../types";

interface Props {
  chats: Chat[];
  chatActivoId: string | null;
  onSeleccionar: (id: string) => void;
  onVolver: () => void;
}

export default function ChatList({
  chats,
  chatActivoId,
  onSeleccionar,
  onVolver,
}: Props) {
  const [busqueda, setBusqueda] = useState("");

  const chatsFiltrados = chats.filter((c) =>
    c.nombreMostrar.toLowerCase().includes(busqueda.toLowerCase()),
  );

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header con búsqueda */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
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
          <h2 className="text-lg font-bold text-gray-800">Mensajes</h2>
          <button className="text-[#1B4D3E] hover:text-[#143d31] transition">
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
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>
        </div>

        <div className="relative">
          <svg
            className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Buscar conversaciones..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full bg-gray-100 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          />
        </div>
      </div>

      {/* Lista de chats */}
      <div className="flex-1 overflow-y-auto">
        {chatsFiltrados.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-8">
            No se encontraron conversaciones
          </p>
        ) : (
          chatsFiltrados.map((chat) => {
            const iniciales = chat.nombreMostrar
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            const activo = chat.id === chatActivoId;

            return (
              <button
                key={chat.id}
                onClick={() => onSeleccionar(chat.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left ${
                  activo ? "bg-green-50 border-l-2 border-[#1B4D3E]" : ""
                }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  {chat.avatarMostrar ? (
                    <img
                      src={chat.avatarMostrar}
                      alt={chat.nombreMostrar}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#1B4D3E] flex items-center justify-center text-white font-bold">
                      {iniciales}
                    </div>
                  )}
                  {/* Indicador en línea (placeholder, ya que el backend aún no lo soporta) */}
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>

                {/* Info del chat */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {chat.nombreMostrar}
                    </p>
                    <span
                      className={`text-xs shrink-0 ml-2 ${
                        chat.noLeidos > 0
                          ? "text-[#1B4D3E] font-bold"
                          : "text-gray-400"
                      }`}
                    >
                      {chat.horaUltimoMensaje}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p
                      className={`text-xs truncate ${
                        chat.noLeidos > 0
                          ? "text-gray-800 font-medium"
                          : "text-gray-500"
                      }`}
                    >
                      {chat.ultimoMensajeTexto}
                    </p>
                    {chat.noLeidos > 0 && (
                      <span className="ml-2 bg-[#1B4D3E] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shrink-0">
                        {chat.noLeidos}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
