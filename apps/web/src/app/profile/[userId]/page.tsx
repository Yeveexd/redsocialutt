"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import FriendButton from "@/components/FriendButton";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import ReportModal from "@/components/ReportModal";
import { useRequireAuth } from "@/components/useRequireAuth";
import {
  API_URL,
  apiFetch,
  errorMessage,
  fullName,
  useCurrentRole,
  username,
  type FriendshipStatus,
  type Paginated,
  type Post,
  type UserSummary,
} from "@/lib/api";

interface Perfil {
  id: string;
  nombre: string;
  apellidos: string;
  correo: string;
  matricula: string | null;
  carrera: string | null;
  cuatrimestre: number | null;
  biografia: string;
  avatar: string | null;
  colorFondo: string | null;
  esPrivado: boolean;
  esAdmin: boolean;
}

interface Friend {
  solicitud_id: string;
  usuario: UserSummary;
}

export default function ProfilePage() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();
  const { user, authenticated } = useRequireAuth();
  const { isAdmin } = useCurrentRole();

  const esMiPerfil = params.userId === "me" || params.userId === user?.id;
  const userId = params.userId === "me" ? user?.id : params.userId;

  const [activeTab, setActiveTab] = useState<"publicaciones" | "amigos">("publicaciones");
  const [profile, setProfile] = useState<Perfil | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendship, setFriendship] = useState<FriendshipStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    if (!authenticated || !userId) return;
    let active = true;

    const load = async () => {
      const token = localStorage.getItem("token");
      const profileRes = await fetch(`${API_URL}/profiles/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!profileRes.ok) {
        const data = await profileRes.json().catch(() => ({}));
        throw new Error(
          esMiPerfil
            ? "Aún no has completado tu perfil."
            : data.message || "Perfil no encontrado",
        );
      }
      const p = await profileRes.json();

      const [postsData, friendsData, status] = await Promise.all([
        apiFetch<Paginated<Post>>(`/posts?autor_id=${userId}&limite=50`),
        apiFetch<{ data: Friend[] }>(`/friendships/usuario/${userId}`),
        esMiPerfil
          ? Promise.resolve(null)
          : apiFetch<FriendshipStatus>(`/friendships/estado/${userId}`),
      ]);

      if (!active) return;
      setProfile({
        id: p.usuario_id,
        nombre: p.nombre,
        apellidos: p.apellidos,
        correo: p.correo_institucional,
        matricula: p.matricula ?? null,
        carrera: p.CARRERAS?.nombre ?? null,
        cuatrimestre: p.cuatrimestre ?? null,
        biografia: p.biografia || "",
        avatar: p.avatar_url ?? null,
        colorFondo: p.color_fondo_perfil ?? null,
        esPrivado: !!p.perfil_privado,
        esAdmin: p.rol_id === 1,
      });
      setPosts(postsData.data);
      setTotalPosts(postsData.meta.total);
      setFriends(friendsData.data);
      setFriendship(status);
    };

    load()
      .catch((err) => active && setError(errorMessage(err)))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [authenticated, userId, esMiPerfil]);

  const sendMessage = async () => {
    if (!profile) return;
    setMessageError("");
    try {
      const chat = await apiFetch<{ id: string }>("/chats/privado", {
        method: "POST",
        json: { usuario_id: profile.id },
      });
      router.push(`/chats?chat=${chat.id}`);
    } catch (err) {
      setMessageError(errorMessage(err));
    }
  };

  if (!user) return null;

  const shell = (content: React.ReactNode) => (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      {content}
    </div>
  );

  if (loading) {
    return shell(<p className="text-center text-gray-500 py-16">Cargando perfil...</p>);
  }

  if (error || !profile) {
    return shell(
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-red-500">{error || "Perfil no disponible"}</p>
        {esMiPerfil ? (
          <Link href="/setup-profile" className="text-[#1B4D3E] font-bold hover:underline">
            Completar mi perfil
          </Link>
        ) : (
          <Link href="/home" className="text-[#1B4D3E] font-bold hover:underline">
            Volver al inicio
          </Link>
        )}
      </div>,
    );
  }

  const esAmigo = friendship?.estado === "amigos";
  const contenidoOculto = profile.esPrivado && !esMiPerfil && !esAmigo;

  return shell(
    <>
      <div className="h-32" style={{ backgroundColor: profile.colorFondo ?? "#1B4D3E" }} />

      <div className="max-w-6xl w-full mx-auto px-4 md:px-6 -mt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-start gap-4 mb-4">
                <Avatar
                  url={profile.avatar}
                  nombre={profile.nombre}
                  apellidos={profile.apellidos}
                  size="w-20 h-20 text-2xl ring-4 ring-white"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-gray-800 break-words">
                    {fullName(profile)}
                  </h2>
                  <p className="text-sm text-gray-500 truncate">@{username(profile.correo)}</p>
                  {profile.esPrivado && (
                    <span className="inline-block mt-1 text-[10px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                      🔒 Perfil privado
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm text-[#1B4D3E] font-medium">
                {profile.carrera ?? "Sin carrera asignada"}
                {profile.cuatrimestre ? ` • ${profile.cuatrimestre}° Cuatrimestre` : ""}
              </p>
              {profile.biografia && !contenidoOculto && (
                <p className="text-sm text-gray-700 mt-3 whitespace-pre-line">{profile.biografia}</p>
              )}
              <p className="text-xs text-gray-500 mt-3">🎓 Universidad Tecnológica de Torreón</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gray-800">{totalPosts}</p>
                <p className="text-xs text-gray-500">Publicaciones</p>
              </div>
              <button onClick={() => setActiveTab("amigos")} className="hover:opacity-80">
                <p className="text-2xl font-bold text-gray-800">{friends.length}</p>
                <p className="text-xs text-gray-500">Amigos</p>
              </button>
            </div>

            <div className="space-y-3">
              {esMiPerfil ? (
                <>
                  <Link
                    href="/setup-profile"
                    className="block w-full bg-white border-2 border-[#1B4D3E] text-[#1B4D3E] font-semibold py-2.5 rounded-lg hover:bg-green-50 transition text-center"
                  >
                    Editar perfil
                  </Link>
                  <Link
                    href="/friends"
                    className="block w-full bg-white border-2 border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition text-center"
                  >
                    Amigos y solicitudes
                  </Link>
                </>
              ) : (
                <>
                  <FriendButton
                    userId={profile.id}
                    initialStatus={friendship}
                    onChange={(s) => {
                      setFriendship(s);
                      // Refrescar la lista de amigos de este perfil
                      apiFetch<{ data: Friend[] }>(`/friendships/usuario/${profile.id}`)
                        .then((d) => setFriends(d.data))
                        .catch(() => {});
                    }}
                  />
                  <button
                    onClick={sendMessage}
                    className="w-full bg-white border-2 border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition"
                  >
                    Enviar mensaje
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="w-full bg-white border border-red-200 text-red-600 text-sm font-semibold py-2 rounded-lg hover:bg-red-50 transition"
                  >
                    Reportar cuenta
                  </button>
                  {messageError && <p className="text-xs text-red-500">{messageError}</p>}
                </>
              )}
            </div>
          </div>

          <div className="space-y-4 lg:mt-16">
            <div className="bg-white rounded-2xl shadow-sm flex border-b border-gray-200">
              {(
                [
                  ["publicaciones", "Publicaciones"],
                  ["amigos", "Amigos"],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-4 px-6 text-sm font-semibold transition ${
                    activeTab === tab
                      ? "text-[#1B4D3E] border-b-2 border-[#1B4D3E]"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {contenidoOculto ? (
              <div className="bg-white rounded-2xl shadow-sm text-center py-12 text-gray-500">
                <p className="text-3xl mb-2">🔒</p>
                <p className="text-sm font-medium">Este perfil es privado</p>
                <p className="text-xs mt-1">Agrega a {profile.nombre} como amigo para ver su contenido.</p>
              </div>
            ) : activeTab === "publicaciones" ? (
              posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user.id}
                    isAdmin={isAdmin}
                    onChange={(up) => setPosts((prev) => prev.map((p) => (p.id === up.id ? up : p)))}
                    onDeleted={(id) => {
                      setPosts((prev) => prev.filter((p) => p.id !== id));
                      setTotalPosts((t) => Math.max(0, t - 1));
                    }}
                    onShared={() => router.push("/home")}
                  />
                ))
              ) : (
                <div className="bg-white rounded-2xl shadow-sm text-center py-12 text-gray-500">
                  <p className="text-sm font-medium">
                    {esMiPerfil
                      ? "Aún no publicas nada."
                      : "Este usuario aún no tiene publicaciones"}
                  </p>
                  {esMiPerfil && (
                    <Link href="/home" className="text-sm text-[#1B4D3E] font-semibold hover:underline">
                      Crear mi primera publicación
                    </Link>
                  )}
                </div>
              )
            ) : friends.length > 0 ? (
              <div className="bg-white rounded-2xl shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-2 p-4">
                {friends.map((f) => (
                  <Link
                    key={f.solicitud_id}
                    href={f.usuario.id === user.id ? "/profile/me" : `/profile/${f.usuario.id}`}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50"
                  >
                    <Avatar
                      url={f.usuario.avatar_url}
                      nombre={f.usuario.nombre}
                      apellidos={f.usuario.apellidos}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{fullName(f.usuario)}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {typeof f.usuario.carrera === "string" ? f.usuario.carrera : "Estudiante UTT"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm text-center py-12 text-gray-500 text-sm">
                {esMiPerfil ? "Aún no tienes amigos." : "Este usuario aún no tiene amigos."}
              </div>
            )}
          </div>
        </div>
      </div>
      {reportOpen && (
        <ReportModal
          tipo="cuenta"
          objetivoId={profile.id}
          subtitulo={`${fullName(profile)} (@${username(profile.correo)})`}
          onClose={() => setReportOpen(false)}
        />
      )}
    </>,
  );
}
