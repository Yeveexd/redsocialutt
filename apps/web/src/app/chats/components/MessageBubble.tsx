"use client";

import { remitenteDe, type Mensaje } from "../types";

interface Props {
  mensaje: Mensaje;
}

export default function MessageBubble({ mensaje }: Props) {
  const getRealUserId = (): string => {
    if (typeof window === "undefined") return "";
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).id : "";
  };

  const esPropio = remitenteDe(mensaje) === getRealUserId();

  const horaFormateada = new Date(mensaje.enviado_en).toLocaleTimeString(
    "es-MX",
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  return (
    <div className={`flex ${esPropio ? "justify-end" : "justify-start"} mb-2`}>
      <div
        className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm ${
          esPropio
            ? "bg-[#1B4D3E] text-white rounded-br-sm"
            : "bg-white text-gray-800 rounded-bl-sm border border-gray-200"
        }`}
      >
        <p className="break-words whitespace-pre-wrap">{mensaje.contenido}</p>
        <div
          className={`flex items-center gap-1 mt-1 ${esPropio ? "justify-end" : ""}`}
        >
          <span
            className={`text-[10px] ${esPropio ? "text-white/60" : "text-gray-400"}`}
          >
            {horaFormateada}
          </span>
        </div>
      </div>
    </div>
  );
}
