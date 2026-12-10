"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Avatar from "@/components/Avatar";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import { useRequireAuth } from "@/components/useRequireAuth";
import {
  apiFetch,
  errorMessage,
  fullName,
  timeAgo,
  useCurrentRole,
  type Aviso,
  type Paginated,
  type Post,
  type UserSummary,
} from "@/lib/api";
import { getAnnouncementsSocket } from "@/lib/socket";

const PAGE_SIZE = 10;
const MAX_FILES = 10;
const MAX_FILE_SIZE = 25 * 1024 * 1024;

interface MiPerfil {
  avatar_url: string | null;
  carrera: string | null;
  cuatrimestre: number | null;
}

function AvisoCard({ aviso, compact = false }: { aviso: Aviso; compact?: boolean }) {
  return (
    <div
      className={`p-3 rounded-xl border ${
        aviso.urgente ? "bg-red-50 border-red-100" : "bg-[#ECFDF5] border-emerald-100"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider ${
            aviso.urgente ? "text-red-700" : "text-[#065F46]"
          }`}
        >
          {aviso.urgente ? "Urgente • " : ""}
          {aviso.categoria}
        </span>
        <span className="text-[10px] text-gray-400">{timeAgo(aviso.publicado_en)}</span>
      </div>
      <p className="font-semibold text-gray-900 mt-0.5 text-sm">{aviso.titulo}</p>
      <p className={`text-gray-600 text-xs mt-1 whitespace-pre-line ${compact ? "line-clamp-2" : ""}`}>
        {aviso.contenido}
      </p>
      <p className="text-gray-400 text-[11px] mt-1">
        {fullName(aviso.autor)}
        {aviso.carrera ? ` • ${aviso.carrera.nombre}` : ""}
      </p>
    </div>
  );
}

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authenticated } = useRequireAuth();
  const { isAdmin } = useCurrentRole();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTab = searchParams.get("tab") === "avisos" ? "avisos" : "feed";
  const setTab = (tab: "feed" | "avisos") =>
    router.replace(tab === "avisos" ? "/home?tab=avisos" : "/home", { scroll: false });

  const [perfil, setPerfil] = useState<MiPerfil | null>(null);
  const [amigos, setAmigos] = useState<UserSummary[]>([]);

  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [feedError, setFeedError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [loadingAvisos, setLoadingAvisos] = useState(true);

  const [newPostContent, setNewPostContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");

  const userId = user?.id;

  // Perfil propio y amigos (barras laterales)
  useEffect(() => {
    if (!userId) return;
    apiFetch<{
      avatar_url: string | null;
      CARRERAS?: { nombre: string } | null;
      cuatrimestre?: number | null;
    }>(`/profiles/${userId}`)
      .then((data) => {
        setPerfil({
          avatar_url: data.avatar_url ?? null,
          carrera: data.CARRERAS?.nombre ?? null,
          cuatrimestre: data.cuatrimestre ?? null,
        });
      })
      .catch(() => {});
    apiFetch<{ data: { usuario: UserSummary }[] }>("/friendships")
      .then((d) => setAmigos(d.data.map((a) => a.usuario)))
      .catch(() => {});
  }, [userId]);

  // Feed
  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    apiFetch<Paginated<Post>>(`/posts?pagina=1&limite=${PAGE_SIZE}`)
      .then((data) => {
        if (!active) return;
        setPosts(data.data);
        setPage(data.meta.pagina);
        setTotalPages(data.meta.total_paginas);
      })
      .catch((err) => active && setFeedError(errorMessage(err)))
      .finally(() => active && setLoadingPosts(false));
    return () => {
      active = false;
    };
  }, [authenticated, reloadKey]);

  // Avisos + tiempo real
  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    apiFetch<Paginated<Aviso>>("/announcements?limite=20")
      .then((data) => active && setAvisos(data.data))
      .catch(() => active && setAvisos([]))
      .finally(() => active && setLoadingAvisos(false));

    const socket = getAnnouncementsSocket();
    const onPublicado = (nuevo: Aviso) => {
      if (!active || !nuevo?.id) return;
      setAvisos((prev) => [nuevo, ...prev.filter((a) => a.id !== nuevo.id)]);
    };
    const onEliminado = (payload: { id?: string }) => {
      if (!active || !payload?.id) return;
      setAvisos((prev) => prev.filter((a) => a.id !== payload.id));
    };

    socket.on("aviso:publicado", onPublicado);
    socket.on("aviso:eliminado", onEliminado);

    return () => {
      active = false;
      socket.off("aviso:publicado", onPublicado);
      socket.off("aviso:eliminado", onEliminado);
    };
  }, [authenticated]);

  // Liberar las URLs de vista previa
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const loadMore = async () => {
    setLoadingPosts(true);
    setFeedError("");
    try {
      const data = await apiFetch<Paginated<Post>>(
        `/posts?pagina=${page + 1}&limite=${PAGE_SIZE}`,
      );
      setPosts((prev) => [...prev, ...data.data.filter((p) => !prev.some((x) => x.id === p.id))]);
      setPage(data.meta.pagina);
      setTotalPages(data.meta.total_paginas);
    } catch (err) {
      setFeedError(errorMessage(err));
    } finally {
      setLoadingPosts(false);
    }
  };

  const reloadFeed = () => {
    setLoadingPosts(true);
    setFeedError("");
    setReloadKey((k) => k + 1);
  };

  const setSelectedFiles = (next: File[]) => {
    setFiles(next);
    setPreviews(next.map((f) => URL.createObjectURL(f)));
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPublishError("");
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selected.some((f) => !f.type.startsWith("image/") && !f.type.startsWith("video/"))) {
      setPublishError("Solo se permiten imágenes o videos");
      return;
    }
    if (selected.some((f) => f.size > MAX_FILE_SIZE)) {
      setPublishError("Cada archivo debe pesar máximo 25MB");
      return;
    }
    const next = [...files, ...selected];
    if (next.length > MAX_FILES) {
      setPublishError(`Máximo ${MAX_FILES} archivos por publicación`);
      return;
    }
    setSelectedFiles(next);
  };

  const addToTop = (post: Post) => {
    setPosts((prev) => [post, ...prev.filter((p) => p.id !== post.id)]);
    setTab("feed");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() && files.length === 0) return;

    setPublishing(true);
    setPublishError("");
    try {
      const form = new FormData();
      if (newPostContent.trim()) form.append("contenido", newPostContent.trim());
      files.forEach((f) => form.append("archivos", f));

      const created = await apiFetch<Post>("/posts", { method: "POST", body: form });
      setNewPostContent("");
      setSelectedFiles([]);
      addToTop(created);
    } catch (err) {
      setPublishError(errorMessage(err));
    } finally {
      setPublishing(false);
    }
  };

  const updatePost = (updated: Post) =>
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === updated.id) return updated;
        // Mantener sincronizada la publicación original dentro de los compartidos
        if (p.publicacion_origen?.id === updated.id) {
          return { ...p, publicacion_origen: updated };
        }
        return p;
      }),
    );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] text-sm text-gray-500">
        Cargando...
      </div>
    );
  }

  const canPublish = (!!newPostContent.trim() || files.length > 0) && !publishing;

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-800 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <Link
            href="/profile/me"
            className="block bg-white rounded-2xl p-5 shadow-xs border border-gray-200 hover:shadow-md transition"
          >
            <div className="flex flex-col items-center text-center">
              <Avatar
                url={perfil?.avatar_url}
                nombre={user.nombre}
                apellidos={user.apellidos}
                size="w-18 h-18 text-xl mb-3"
              />
              <h2 className="font-bold text-gray-900 text-base leading-tight">{fullName(user)}</h2>
              <span className="text-xs text-gray-500 mt-0.5 break-all">{user.correo_institucional}</span>
            </div>
            <div className="border-t border-gray-100 mt-5 pt-4 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between gap-2 py-1">
                <span className="text-gray-400">Carrera:</span>
                <span className="font-semibold text-gray-800 text-right">
                  {perfil?.carrera ?? "Sin asignar"}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-400">Cuatrimestre:</span>
                <span className="font-semibold text-gray-800">
                  {perfil?.cuatrimestre ? `${perfil.cuatrimestre}°` : "—"}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-400">Amigos:</span>
                <span className="font-semibold text-gray-800">{amigos.length}</span>
              </div>
            </div>
          </Link>

          <div className="bg-white rounded-2xl p-3 shadow-xs border border-gray-200 space-y-1">
            {(
              [
                ["feed", "🏠", "Feed de la Universidad"],
                ["avisos", "📢", "Avisos UTT"],
              ] as const
            ).map(([tab, icon, label]) => (
              <button
                key={tab}
                onClick={() => setTab(tab)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  activeTab === tab
                    ? "font-semibold text-[#065F46] bg-[#ECFDF5]"
                    : "font-medium text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span className="p-1.5 rounded-lg bg-gray-100">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
            <Link
              href="/friends"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              <span className="p-1.5 rounded-lg bg-gray-100">🤝</span>
              <span>Amigos y solicitudes</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 transition"
              >
                <span className="p-1.5 rounded-lg bg-amber-200/70">🛡️</span>
                <span>Panel de Admin</span>
              </Link>
            )}
          </div>
        </aside>

        <section className="col-span-1 lg:col-span-6 space-y-5">
          <div className="flex lg:hidden bg-white rounded-2xl border border-gray-200 p-1">
            {(
              [
                ["feed", "Inicio"],
                ["avisos", "Avisos UTT"],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                onClick={() => setTab(tab)}
                className={`flex-1 py-2 text-sm font-semibold rounded-xl ${
                  activeTab === tab ? "bg-[#ECFDF5] text-[#065F46]" : "text-gray-500"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "feed" ? (
            <>
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
                <form onSubmit={handleCreatePost}>
                  <div className="flex items-start gap-3">
                    <Avatar url={perfil?.avatar_url} nombre={user.nombre} apellidos={user.apellidos} />
                    <textarea
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      maxLength={5000}
                      rows={newPostContent ? 3 : 1}
                      placeholder={`¿Qué estás pensando, ${user.nombre}? Comparte con tu comunidad...`}
                      className="w-full bg-gray-100 hover:bg-gray-200/70 focus:bg-white border border-transparent focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 rounded-2xl py-2.5 px-4 text-sm outline-none transition resize-none"
                    />
                  </div>

                  {files.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {files.map((f, i) => (
                        <div key={`${f.name}-${i}`} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                          {f.type.startsWith("video/") ? (
                            <video src={previews[i]} className="w-full h-full object-cover" muted />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={previews[i]} alt={f.name} className="w-full h-full object-cover" />
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedFiles(files.filter((_, j) => j !== i))}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-sm leading-none"
                            aria-label={`Quitar ${f.name}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {publishError && <p className="text-red-500 text-xs mt-2">{publishError}</p>}

                  <div className="flex items-center justify-between border-t border-gray-100 mt-3 pt-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      hidden
                      onChange={handleFiles}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                    >
                      <span className="text-emerald-700">📷</span>
                      <span>Foto/Video</span>
                    </button>
                    <button
                      type="submit"
                      disabled={!canPublish}
                      className="bg-[#065F46] hover:bg-emerald-900 text-white font-semibold text-xs px-5 py-2 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                    >
                      {publishing ? "Publicando..." : "Publicar"}
                    </button>
                  </div>
                </form>
              </div>

              {feedError && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-2xl p-4 flex items-center justify-between">
                  <span>{feedError}</span>
                  <button onClick={reloadFeed} className="font-semibold hover:underline">
                    Reintentar
                  </button>
                </div>
              )}

              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUserId={user.id}
                  isAdmin={isAdmin}
                  onChange={updatePost}
                  onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
                  onShared={addToTop}
                />
              ))}

              {!loadingPosts && !feedError && posts.length === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
                  Aún no hay publicaciones. ¡Sé el primero en publicar!
                </div>
              )}

              {loadingPosts && (
                <p className="text-center text-sm text-gray-400 py-4">Cargando publicaciones...</p>
              )}

              {!loadingPosts && page < totalPages && (
                <button
                  onClick={loadMore}
                  className="w-full py-2.5 text-sm font-semibold text-[#065F46] bg-white border border-gray-200 rounded-2xl hover:bg-[#ECFDF5] transition"
                >
                  Cargar más
                </button>
              )}
            </>
          ) : (
            <div className="space-y-3">
              {loadingAvisos ? (
                <p className="text-center text-sm text-gray-400 py-4">Cargando avisos...</p>
              ) : avisos.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
                  No hay avisos por ahora.
                </div>
              ) : (
                avisos.map((a) => <AvisoCard key={a.id} aviso={a} />)
              )}
            </div>
          )}
        </section>

        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">Avisos UTT</h3>
              {avisos.some((a) => a.urgente) && (
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              )}
            </div>
            <div className="space-y-3 text-xs">
              {loadingAvisos ? (
                <p className="text-gray-400">Cargando...</p>
              ) : avisos.length === 0 ? (
                <p className="text-gray-400">No hay avisos recientes.</p>
              ) : (
                avisos.slice(0, 3).map((a) => <AvisoCard key={a.id} aviso={a} compact />)
              )}
            </div>
            {avisos.length > 3 && (
              <button
                onClick={() => setTab("avisos")}
                className="mt-3 text-xs font-semibold text-[#065F46] hover:underline"
              >
                Ver todos los avisos
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">Mis amigos</h3>
              <Link href="/friends" className="text-xs font-semibold text-[#065F46] hover:underline">
                Ver todos
              </Link>
            </div>
            {amigos.length === 0 ? (
              <p className="text-xs text-gray-400">
                Aún no tienes amigos.{" "}
                <Link href="/search" className="text-[#065F46] font-semibold hover:underline">
                  Busca compañeros
                </Link>
              </p>
            ) : (
              <div className="space-y-2">
                {amigos.slice(0, 6).map((a) => (
                  <Link
                    key={a.id}
                    href={`/profile/${a.id}`}
                    className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-gray-50 transition"
                  >
                    <Avatar url={a.avatar_url} nombre={a.nombre} apellidos={a.apellidos} size="w-8 h-8 text-[10px]" />
                    <span className="text-xs font-semibold text-gray-800 truncate">{fullName(a)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <p className="px-2 text-[11px] text-gray-400">
            © 2026 Coyotegram • Universidad Tecnológica de Torreón
          </p>
        </aside>
      </main>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] text-sm text-gray-500">
          Cargando...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
