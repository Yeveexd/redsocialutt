"use client";

import { useState } from "react";
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";
import { mockChats } from "./mockData";

type Filtro = "todos" | "no-leidos" | "grupos";

export default function ChatsPage() {
  const [chatActivoId, setChatActivoId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [vistaMovil, setVistaMovil] = useState<"lista" | "chat">("lista");

  const chatActivo = mockChats.find((c) => c.id === chatActivoId) || null;

  const handleSeleccionar = (id: string) => {
    setChatActivoId(id);
    setVistaMovil("chat");
  };

  const handleVolver = () => {
    setVistaMovil("lista");
  };

  const chatsFiltrados = mockChats.filter((c) => {
    if (filtro === "no-leidos") return c.noLeidos > 0;
    if (filtro === "grupos") return false;
    return true;
  });

  const totalNoLeidos = mockChats.reduce((acc, c) => acc + c.noLeidos, 0);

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
                    Todos {mockChats.length}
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
                <ChatList
                  chats={chatsFiltrados}
                  chatActivoId={chatActivoId}
                  onSeleccionar={handleSeleccionar}
                  onVolver={handleVolver}
                />
              </div>

              <button className="md:hidden absolute bottom-20 right-6 bg-[#1B4D3E] text-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2 hover:bg-[#143d31] transition">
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span className="text-sm font-semibold">Nuevo</span>
              </button>
            </div>
          </div>

          <div
            className={`flex-1 ${vistaMovil === "lista" ? "hidden md:flex" : "flex"}`}
          >
            {chatActivo ? (
              <ChatWindow chat={chatActivo} onVolver={handleVolver} />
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

      <nav className="md:hidden bg-white border-t border-gray-200 fixed bottom-0 left-0 right-0 z-20">
        <div className="flex items-center justify-around py-2">
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-[#1B4D3E]">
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
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="text-xs">Inicio</span>
          </button>
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-[#1B4D3E]">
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <span className="text-xs">Explorar</span>
          </button>
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-[#1B4D3E]">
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span className="text-xs">Crear</span>
          </button>
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-[#1B4D3E]">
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="text-xs">Perfil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
