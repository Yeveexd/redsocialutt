"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

interface Perfil {
  id: string;
  nombre: string;
  apellidos: string;
  username: string;
  matricula: string;
  carrera: string;
  cuatrimestre: number;
  universidad: string;
  biografia: string;
  avatar: string | null;
  colorFondo: string | null;
  esPrivado: boolean;
  stats: {
    publicaciones: number;
    seguidores: number;
    siguiendo: number;
  };
  esAdmin: boolean;
  publicaciones: {
    id: string;
    contenido: string;
    titulo: string;
    tipo: string;
    creado_en: string;
    multimedia: any[];
    reacciones: number;
    comentarios: number;
    autor: any;
  }[];
}

export default function ProfilePage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<"publicaciones" | "guardados">(
    "publicaciones",
  );
  const [profile, setProfile] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const esMiPerfil = params.userId === "me";

  const getRealUserId = (): string => {
    if (typeof window === "undefined") return "";
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).id : "";
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userId = esMiPerfil ? getRealUserId() : (params.userId as string);

        if (!userId) {
          setError("No hay sesión activa. Inicia sesión primero.");
          setLoading(false);
          return;
        }

        const token = localStorage.getItem("token");
        const headers: HeadersInit = token
          ? { Authorization: `Bearer ${token}` }
          : {};

        const profileRes = await fetch(`${API_URL}/profiles/${userId}`);

        if (!profileRes.ok) {
          const data = await profileRes.json();
          throw new Error(data.message || "Perfil no encontrado");
        }

        const profileData = await profileRes.json();

        let publicaciones = [];
        try {
          const postsRes = await fetch(`${API_URL}/posts?autor_id=${userId}`, {
            headers,
          });

          if (postsRes.ok) {
            const postsData = await postsRes.json();
            publicaciones = postsData.data || [];
          }
        } catch (err) {
          console.warn("No se pudieron cargar las publicaciones:", err);
        }

        setProfile({
          id: profileData.usuario_id,
          nombre: profileData.nombre,
          apellidos: profileData.apellidos,
          username: profileData.correo_institucional?.split("@")[0] || "",
          matricula: profileData.matricula || "Sin matrícula",
          carrera: profileData.CARRERAS?.nombre || "Sin carrera asignada",
          cuatrimestre: profileData.cuatrimestre || 0,
          universidad: "Universidad Tecnológica de Torreón",
          biografia: profileData.biografia || "",
          avatar: profileData.avatar_url,
          colorFondo: profileData.color_fondo_perfil,
          esPrivado: profileData.perfil_privado,
          stats: {
            publicaciones: publicaciones.length,
            seguidores: 0,
            siguiendo: 0,
          },
          esAdmin: profileData.rol_id === 1,
          publicaciones: publicaciones.map((p: any) => ({
            id: p.id,
            contenido: p.contenido || "",
            tipo: p.tipo,
            creado_en: p.creado_en,
            multimedia: p.multimedia || [],
            reacciones: p.reacciones || 0,
            comentarios: p.comentarios || 0,
            autor: p.autor || null,
          })),
        });
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [params.userId, esMiPerfil]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Cargando perfil...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">
        <p className="text-red-500">{error || "Perfil no disponible"}</p>
        <a href="/login" className="text-[#1B4D3E] font-bold hover:underline">
          Ir a login
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
            <h1 className="text-xl font-bold text-gray-800">
              {esMiPerfil ? "Mi perfil" : "Perfil de usuario"}
            </h1>
          </div>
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
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-20 h-20 rounded-full bg-[#1B4D3E] flex items-center justify-center text-white text-2xl font-bold shrink-0 overflow-hidden">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={profile.nombre}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    profile.nombre
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-gray-800 truncate">
                    {profile.nombre} {profile.apellidos}
                  </h2>
                  <p className="text-sm text-gray-500 truncate">
                    @{profile.username}
                  </p>
                  <p className="text-sm text-[#1B4D3E] font-medium mt-1">
                    {profile.carrera} • {profile.cuatrimestre}° Cuatrimestre
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-700 mb-3">{profile.biografia}</p>

              <div className="flex items-center gap-2 text-xs text-gray-500">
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
                    d="M12 14l9-5-9-5-9 5 9 5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                  />
                </svg>
                <span>{profile.universidad}</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-800">
                    {profile.stats.publicaciones}
                  </p>
                  <p className="text-xs text-gray-500">Publicaciones</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">
                    {profile.stats.seguidores}
                  </p>
                  <p className="text-xs text-gray-500">Seguidores</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">
                    {profile.stats.siguiendo}
                  </p>
                  <p className="text-xs text-gray-500">Siguiendo</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {esMiPerfil ? (
                <>
                  <a
                    href="/setup-profile"
                    className="block w-full bg-white border-2 border-[#1B4D3E] text-[#1B4D3E] font-semibold py-2.5 rounded-lg hover:bg-green-50 transition text-center"
                  >
                    Editar perfil
                  </a>
                  {profile.esAdmin && (
                    <button className="w-full bg-white border-2 border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition">
                      Cambiarse al dashboard administrativo
                    </button>
                  )}
                </>
              ) : (
                <button className="w-full bg-[#1B4D3E] text-white font-semibold py-2.5 rounded-lg hover:bg-[#143d31] transition">
                  Seguir
                </button>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab("publicaciones")}
                  className={`flex-1 py-4 px-6 text-sm font-semibold transition ${
                    activeTab === "publicaciones"
                      ? "text-[#1B4D3E] border-b-2 border-[#1B4D3E]"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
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
                        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                      />
                    </svg>
                    Publicaciones
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("guardados")}
                  className={`flex-1 py-4 px-6 text-sm font-semibold transition ${
                    activeTab === "guardados"
                      ? "text-[#1B4D3E] border-b-2 border-[#1B4D3E]"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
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
                        d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                      />
                    </svg>
                    Guardados
                  </span>
                </button>
              </div>

              <div className="p-6">
                {activeTab === "publicaciones" ? (
                  profile.publicaciones.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {profile.publicaciones.map((pub) => (
                        <div
                          key={pub.id}
                          className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition"
                        >
                          {/* Si tiene multimedia, mostrar primera imagen */}
                          {pub.multimedia.length > 0 && (
                            <div className="aspect-square bg-gray-100">
                              <img
                                src={pub.multimedia[0].url}
                                alt="Post"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          {/* Contenido */}
                          <div className="p-3">
                            {/* Avatar + nombre del autor */}
                            {pub.autor && (
                              <div className="flex items-center gap-2 mb-2">
                                {pub.autor.avatar_url ? (
                                  <img
                                    src={pub.autor.avatar_url}
                                    alt={pub.autor.nombre}
                                    className="w-6 h-6 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-[#1B4D3E] flex items-center justify-center text-white text-[10px] font-bold">
                                    {pub.autor.nombre[0]}
                                  </div>
                                )}
                                <span className="text-xs font-semibold text-gray-700 truncate">
                                  {pub.autor.nombre} {pub.autor.apellidos}
                                </span>
                              </div>
                            )}

                            {/* Texto del post */}
                            <p className="text-xs text-gray-700 line-clamp-3 mb-2">
                              {pub.contenido}
                            </p>

                            {/* Stats */}
                            <div className="flex items-center justify-between text-[10px] text-gray-400">
                              <span>
                                {new Date(pub.creado_en).toLocaleDateString(
                                  "es-MX",
                                  {
                                    day: "numeric",
                                    month: "short",
                                  },
                                )}
                              </span>
                              <div className="flex items-center gap-2">
                                {pub.reacciones > 0 && (
                                  <span className="flex items-center gap-1">
                                    <svg
                                      className="w-3 h-3"
                                      fill="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    </svg>
                                    {pub.reacciones}
                                  </span>
                                )}
                                {pub.comentarios > 0 && (
                                  <span className="flex items-center gap-1">
                                    <svg
                                      className="w-3 h-3"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                      />
                                    </svg>
                                    {pub.comentarios}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <svg
                        className="w-16 h-16 mx-auto mb-4 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <p className="text-sm font-medium">
                        {esMiPerfil
                          ? "Sube tu primera publicación"
                          : "Este usuario aún no tiene publicaciones"}
                      </p>
                    </div>
                  )
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <svg
                      className="w-16 h-16 mx-auto mb-4 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                      />
                    </svg>
                    <p className="text-sm">No tienes publicaciones guardadas</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
