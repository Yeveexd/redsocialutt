"use client";

import { useState, useEffect } from "react";
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";
import type { Chat, Miembro } from "./types";

const API_URL = "http://localhost:8080";

export default function ChatsPage() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatActivoId, setChatActivoId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<"todos" | "no-leidos" | "grupos">(
    "todos",
  );
  const [vistaMovil, setVistaMovil] = useState<"lista" | "chat">("lista");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const chatActivo = chats.find((c) => c.id === chatActivoId) || null;

  const getRealUserId = (): string => {
    if (typeof window === "undefined") return "";
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).id : "";
  };

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No hay sesión activa");
          setLoading(false);
          return;
        }

        const userId = getRealUserId();

        const res = await fetch(`${API_URL}/chats`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          throw new Error("No se pudieron cargar los chats");
        }

        const data = await res.json();
        const chatsData = data.data || [];

        const chatsMapeados: Chat[] = chatsData.map((chat: any) => {
          const otrosMiembros =
            chat.miembros?.filter((m: Miembro) => m.id !== userId) || [];
          const otroUsuario = otrosMiembros[0];

          const nombreMostrar =
            chat.nombre ||
            (otroUsuario
              ? `${otroUsuario.nombre} ${otroUsuario.apellidos}`
              : "Chat desconocido");

          const avatarMostrar = otroUsuario?.avatar_url || null;

          const ultimoMensajeTexto =
            chat.ultimo_mensaje?.contenido || "Sin mensajes";
          const horaUltimoMensaje = chat.ultimo_mensaje
            ? new Date(chat.ultimo_mensaje.enviado_en).toLocaleTimeString(
                "es-MX",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                },
              )
            : new Date(chat.creado_en).toLocaleTimeString("es-MX", {
                hour: "2-digit",
                minute: "2-digit",
              });

          return {
            ...chat,
            nombreMostrar,
            avatarMostrar,
            otroUsuarioId: otroUsuario?.id || "",
            ultimoMensajeTexto,
            horaUltimoMensaje,
            noLeidos: 0,
            mensajes: [],
          };
        });

        setChats(chatsMapeados);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  const handleSeleccionar = async (chatId: string) => {
    setChatActivoId(chatId);
    setVistaMovil("chat");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/messages/chat/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        const mensajes = data.data || [];

        setChats((prev) =>
          prev.map((c) => (c.id === chatId ? { ...c, mensajes } : c)),
        );
      }
    } catch (err) {
      console.warn("No se pudieron cargar los mensajes:", err);
    }
  };

  const handleVolver = () => {
    setVistaMovil("lista");
  };

  const handleEnviarMensaje = async (chatId: string, texto: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/messages/chat/${chatId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contenido: texto }),
      });

      if (res.ok) {
        const nuevoMensaje = await res.json();

        setChats((prev) =>
          prev.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  mensajes: [...c.mensajes, nuevoMensaje],
                  ultimoMensajeTexto: nuevoMensaje.contenido,
                  horaUltimoMensaje: new Date(
                    nuevoMensaje.enviado_en,
                  ).toLocaleTimeString("es-MX", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                }
              : c,
          ),
        );
      }
    } catch (err) {
      console.error("Error al enviar mensaje:", err);
    }
  };

  const chatsFiltrados = chats.filter((c) => {
    if (filtro === "no-leidos") return c.noLeidos > 0;
    if (filtro === "grupos") return c.tipo === "grupal";
    return true;
  });

  const totalNoLeidos = chats.reduce((acc, c) => acc + c.noLeidos, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Cargando chats...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">
        <p className="text-red-500">{error}</p>
        <a href="/login" className="text-[#1B4D3E] font-bold hover:underline">
          Ir a login
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="text-gray-700 hover:text-gray-900">
              <svg
                className="w-6 h-6"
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
            <h1 className="text-xl font-bold text-gray-800">Mensajes</h1>
          </div>
          <div className="flex items-center gap-3">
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
            <div className="w-10 h-10 rounded-full bg-[#1B4D3E] flex items-center justify-center text-white font-bold text-sm">
              AD
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-6xl w-full mx-auto px-0 md:px-6 py-0 md:py-6">
        <div className="bg-white md:rounded-2xl md:shadow-sm h-[calc(100vh-80px)] md:h-[calc(100vh-128px)] overflow-hidden flex">
          <div
            className={`w-full md:w-96 lg:w-[420px] shrink-0 border-r border-gray-200 ${vistaMovil === "chat" ? "hidden md:block" : "block"}`}
          >
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-800">
                    Lista de Mensajes
                  </h2>
                  <div className="flex items-center gap-2">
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
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </button>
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
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="relative mb-4">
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
                    className="w-full bg-gray-100 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setFiltro("todos")}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      filtro === "todos"
                        ? "bg-[#1B4D3E] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    Todos {chats.length}
                  </button>
                  <button
                    onClick={() => setFiltro("no-leidos")}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      filtro === "no-leidos"
                        ? "bg-[#1B4D3E] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    No leídos {totalNoLeidos > 0 && totalNoLeidos}
                  </button>
                  <button
                    onClick={() => setFiltro("grupos")}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      filtro === "grupos"
                        ? "bg-[#1B4D3E] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    Grupos
                  </button>
                </div>
              </div>

              <div className="mx-4 mt-4 mb-2">
                <button className="w-full bg-gradient-to-r from-[#1B4D3E] to-[#2d6a4f] rounded-lg p-3 flex items-center gap-3 hover:shadow-md transition">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 14l9-5-9-5-9 5 9 5z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-white text-sm font-semibold">
                      Comunidad Coyotes UTT
                    </p>
                    <p className="text-white/70 text-xs">
                      Salas de estudio abiertas en biblioteca
                    </p>
                  </div>
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                {chatsFiltrados.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
                    <svg
                      className="w-16 h-16 mb-4 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                    <p className="text-sm font-medium text-center">
                      {filtro === "todos"
                        ? "Aún no tienes conversaciones"
                        : filtro === "no-leidos"
                          ? "No tienes mensajes sin leer"
                          : "No estás en ningún grupo"}
                    </p>
                    <p className="text-xs text-center mt-1">
                      {filtro === "todos"
                        ? "Inicia un chat con alguien para comenzar"
                        : "Cambia los filtros para ver más chats"}
                    </p>
                  </div>
                ) : (
                  <ChatList
                    chats={chatsFiltrados}
                    chatActivoId={chatActivoId}
                    onSeleccionar={handleSeleccionar}
                    onVolver={handleVolver}
                  />
                )}
              </div>
            </div>
          </div>

          <div
            className={`flex-1 ${vistaMovil === "lista" ? "hidden md:flex" : "flex"}`}
          >
            {chatActivo ? (
              <ChatWindow
                chat={chatActivo}
                onVolver={handleVolver}
                onEnviarMensaje={handleEnviarMensaje}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-gray-400 p-8">
                <svg
                  className="w-20 h-20 mb-4 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                <p className="text-sm font-medium">
                  Selecciona una conversación
                </p>
                <p className="text-xs mt-1">
                  Elige un chat de la lista para comenzar
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
