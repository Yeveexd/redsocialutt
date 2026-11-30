"use client";

import type { Mensaje } from "../types";

interface Props {
  mensaje: Mensaje;
}

export default function MessageBubble({ mensaje }: Props) {
  return (
    <div
      className={`flex ${mensaje.esPropio ? "justify-end" : "justify-start"} mb-2`}
    >
      <div
        className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm ${
          mensaje.esPropio
            ? "bg-[#1B4D3E] text-white rounded-br-sm"
            : "bg-white text-gray-800 rounded-bl-sm border border-gray-200"
        }`}
      >
        <p className="break-words whitespace-pre-wrap">{mensaje.texto}</p>
        <div
          className={`flex items-center gap-1 mt-1 ${mensaje.esPropio ? "justify-end" : ""}`}
        >
          <span
            className={`text-[10px] ${mensaje.esPropio ? "text-white/60" : "text-gray-400"}`}
          >
            {mensaje.hora}
          </span>
          {mensaje.esPropio && mensaje.estado && (
            <svg
              className={`w-3 h-3 ${
                mensaje.estado === "leido" ? "text-blue-300" : "text-white/60"
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mensaje.estado === "leido" ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7M3 13l4 4L17 7"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              )}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
