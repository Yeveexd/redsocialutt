"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const PAGE_SIZE = 10;
const MAX_FILES = 10;
const MAX_FILE_SIZE = 25 * 1024 * 1024;

interface SessionUser {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional: string;
  rol_id?: number;
}

interface Autor {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional: string;
  avatar_url: string | null;
  cuatrimestre?: number | null;
}

interface Media {
  id: string;
  tipo: "imagen" | "video";
  url: string;
  mime_type: string;
}

interface Post {
  id: string;
  contenido: string | null;
  tipo: string;
  creado_en: string;
  autor: Autor;
  multimedia: Media[];
  reacciones: number;
  comentarios: number;
  publicacion_origen: Post | null;
  publicacion_origen_id: string | null;
}

interface Aviso {
  id: string;
  titulo: string;
  contenido: string;
  categoria: string;
  urgente: boolean;
  publicado_en: string;
  autor: { nombre: string; apellidos: string };
  carrera: { nombre: string } | null;
}

interface MiPerfil {
  avatar_url: string | null;
  carrera: string | null;
  cuatrimestre: number | null;
}

class UnauthorizedError extends Error {}

const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const useStorageItem = (key: string) =>
  useSyncExternalStore(
    subscribeStorage,
    () => localStorage.getItem(key),
    () => undefined,
  );

const initials = (nombre?: string, apellidos?: string) =>
  `${nombre?.[0] ?? ""}${apellidos?.[0] ?? ""}`.toUpperCase() || "?";

const fullName = (a: { nombre: string; apellidos: string }) =>
  `${a.nombre} ${a.apellidos}`.trim();

const username = (correo?: string) => correo?.split("@")[0] ?? "";

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
function timeAgo(iso: string) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
  }
  return "Justo ahora";
}

function Avatar({
  url,
  nombre,
  apellidos,
  size = "w-10 h-10 text-sm",
}: {
  url?: string | null;
  nombre?: string;
  apellidos?: string;
  size?: string;
}) {
  if (url) {
    return (
      <img
        src={url}
        alt={`${nombre ?? ""} ${apellidos ?? ""}`}
        className={`${size} rounded-full object-cover shrink-0 ring-1 ring-emerald-200`}
      />
    );
  }
  return (
    <div
      className={`${size} rounded-full bg-emerald-100 text-[#065F46] font-bold flex items-center justify-center shrink-0 ring-1 ring-emerald-200`}
    >
      {initials(nombre, apellidos)}
    </div>
  );
}

function MediaGrid({ media }: { media: Media[] }) {
  if (media.length === 0) return null;
  return (
    <div
      className={`grid gap-1 ${media.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}
    >
      {media.map((m) =>
        m.tipo === "video" ? (
          <video
            key={m.id}
            src={m.url}
            controls
            className="w-full max-h-[28rem] bg-black object-contain"
          />
        ) : (
          <img
            key={m.id}
            src={m.url}
            alt=""
            className="w-full max-h-[28rem] object-cover bg-gray-100"
          />
        ),
      )}
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // undefined = aún no se lee (SSR), null = sin sesión
  const token = useStorageItem("token");
  const rawUser = useStorageItem("user");
  const user = useMemo<SessionUser | null | undefined>(() => {
    if (rawUser === undefined) return undefined;
    if (!rawUser) return null;
    try {
      return JSON.parse(rawUser) as SessionUser;
    } catch {
      return null;
    }
  }, [rawUser]);
  const [perfil, setPerfil] = useState<MiPerfil | null>(null);

  const [activeTab, setActiveTab] = useState<"home" | "announcements">("home");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [feedError, setFeedError] = useState("");

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [loadingAvisos, setLoadingAvisos] = useState(true);

  const [newPostContent, setNewPostContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");

  const [sharingId, setSharingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }, [router]);

  const apiFetch = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: {
          ...(init.headers ?? {}),
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) throw new UnauthorizedError();
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message;
        throw new Error(msg || "Ocurrió un error");
      }
      return res.json();
    },
    [token],
  );

  const handleError = useCallback(
    (err: unknown, setter: (msg: string) => void) => {
      if (err instanceof UnauthorizedError) {
        logout();
        return;
      }
      setter(err instanceof Error ? err.message : "Ocurrió un error");
    },
    [logout],
  );

  // Sesión
  useEffect(() => {
    if (token === undefined || user === undefined) return;
    if (!token || !user) logout();
  }, [token, user, logout]);

  // Perfil propio (avatar, carrera)
  useEffect(() => {
    if (!user) return;
    fetch(`${API_URL}/profiles/${user.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setPerfil({
          avatar_url: data.avatar_url ?? null,
          carrera: data.CARRERAS?.nombre ?? null,
          cuatrimestre: data.cuatrimestre ?? null,
        });
      })
      .catch(() => {});
  }, [user]);

  const fetchPosts = useCallback(
    async (pageToLoad: number) => {
      const params = new URLSearchParams({
        pagina: String(pageToLoad),
        limite: String(PAGE_SIZE),
      });
      if (search) params.set("busqueda", search);
      return apiFetch(`/posts?${params}`);
    },
    [search, apiFetch],
  );

  // Carga inicial del feed y cada vez que cambia la búsqueda o se reintenta
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchPosts(1)
      .then((data) => {
        if (!active) return;
        setPosts(data.data);
        setPage(data.meta.pagina);
        setTotalPages(data.meta.total_paginas);
      })
      .catch((err) => active && handleError(err, setFeedError))
      .finally(() => active && setLoadingPosts(false));
    return () => {
      active = false;
    };
  }, [token, fetchPosts, handleError, reloadKey]);

  const loadMore = async () => {
    setLoadingPosts(true);
    setFeedError("");
    try {
      const data = await fetchPosts(page + 1);
      setPosts((prev) => [...prev, ...data.data]);
      setPage(data.meta.pagina);
      setTotalPages(data.meta.total_paginas);
    } catch (err) {
      handleError(err, setFeedError);
    } finally {
      setLoadingPosts(false);
    }
  };

  const reloadFeed = () => {
    setLoadingPosts(true);
    setFeedError("");
    setReloadKey((k) => k + 1);
  };

  const applySearch = (value: string) => {
    if (value === search) return;
    setLoadingPosts(true);
    setLoadingAvisos(true);
    setFeedError("");
    setSearch(value);
  };

  useEffect(() => {
    if (!token) return;
    let active = true;
    const params = new URLSearchParams({ limite: "20" });
    if (search) params.set("busqueda", search);
    apiFetch(`/announcements?${params}`)
      .then((data) => active && setAvisos(data.data))
      .catch((err) => active && handleError(err, () => setAvisos([])))
      .finally(() => active && setLoadingAvisos(false));
    return () => {
      active = false;
    };
  }, [token, search, apiFetch, handleError]);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPublishError("");
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    const invalid = selected.find(
      (f) => !f.type.startsWith("image/") && !f.type.startsWith("video/"),
    );
    if (invalid) {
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
    setFiles(next);
  };

  const goToFeedTop = () => {
    setActiveTab("home");
    setSearchInput("");
    applySearch("");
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

      const created: Post = await apiFetch("/posts", {
        method: "POST",
        body: form,
      });

      setNewPostContent("");
      setFiles([]);
      setPosts((prev) => [created, ...prev.filter((p) => p.id !== created.id)]);
      goToFeedTop();
    } catch (err) {
      handleError(err, setPublishError);
    } finally {
      setPublishing(false);
    }
  };

  const handleShare = async (post: Post) => {
    const originId = post.publicacion_origen?.id ?? post.id;
    setSharingId(post.id);
    try {
      const form = new FormData();
      form.append("publicacion_origen_id", originId);
      const created: Post = await apiFetch("/posts", {
        method: "POST",
        body: form,
      });
      setPosts((prev) => [created, ...prev]);
      goToFeedTop();
    } catch (err) {
      handleError(err, (msg) => alert(msg));
    } finally {
      setSharingId(null);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("¿Eliminar esta publicación?")) return;
    setDeletingId(postId);
    try {
      await apiFetch(`/posts/${postId}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      handleError(err, (msg) => alert(msg));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applySearch(searchInput.trim());
  };

  if (!user || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] text-sm text-gray-500">
        Cargando...
      </div>
    );
  }

  const canPublish = (!!newPostContent.trim() || files.length > 0) && !publishing;

  const renderPost = (post: Post) => {
    const shared = post.publicacion_origen;
    const isShare = !!post.publicacion_origen_id;
    const isMine = post.autor.id === user.id;

    return (
      <article
        key={post.id}
        className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden transition hover:shadow-md"
      >
        <div className="p-4 flex items-start justify-between gap-3">
          <Link
            href={isMine ? "/profile/me" : `/profile/${post.autor.id}`}
            className="flex items-center gap-3 min-w-0"
          >
            <Avatar
              url={post.autor.avatar_url}
              nombre={post.autor.nombre}
              apellidos={post.autor.apellidos}
            />
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 text-sm truncate hover:underline">
                {fullName(post.autor)}
              </h3>
              <p className="text-gray-400 text-xs truncate">
                @{username(post.autor.correo_institucional)} •{" "}
                {timeAgo(post.creado_en)}
                {isShare && " • compartió una publicación"}
              </p>
            </div>
          </Link>

          {isMine && (
            <button
              onClick={() => handleDelete(post.id)}
              disabled={deletingId === post.id}
              className="text-xs text-gray-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
              title="Eliminar publicación"
            >
              {deletingId === post.id ? "Eliminando..." : "Eliminar"}
            </button>
          )}
        </div>

        {post.contenido && (
          <div className="px-4 pb-3">
            <p className="text-gray-800 text-sm whitespace-pre-line leading-relaxed break-words">
              {post.contenido}
            </p>
          </div>
        )}

        <MediaGrid media={post.multimedia} />

        {isShare && (
          <div className="mx-4 mb-3 border border-gray-200 rounded-xl overflow-hidden">
            {shared ? (
              <>
                <div className="p-3 flex items-center gap-2">
                  <Avatar
                    url={shared.autor.avatar_url}
                    nombre={shared.autor.nombre}
                    apellidos={shared.autor.apellidos}
                    size="w-7 h-7 text-[10px]"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 text-xs truncate">
                      {fullName(shared.autor)}
                    </p>
                    <p className="text-gray-400 text-[10px]">
                      {timeAgo(shared.creado_en)}
                    </p>
                  </div>
                </div>
                {shared.contenido && (
                  <p className="px-3 pb-3 text-gray-800 text-sm whitespace-pre-line break-words">
                    {shared.contenido}
                  </p>
                )}
                <MediaGrid media={shared.multimedia} />
              </>
            ) : (
              <p className="p-3 text-xs text-gray-400 italic">
                Esta publicación ya no está disponible.
              </p>
            )}
          </div>
        )}

        <div className="px-4 py-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-[#065F46] text-white flex items-center justify-center text-[10px]">
              🐾
            </span>
            <span>{post.reacciones} aullidos</span>
          </div>
          <span>{post.comentarios} comentarios</span>
        </div>

        <div className="px-2 py-1 border-t border-gray-100">
          <button
            onClick={() => handleShare(post)}
            disabled={sharingId === post.id || (isShare && !shared)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            <span>{sharingId === post.id ? "Compartiendo..." : "Compartir"}</span>
          </button>
        </div>
      </article>
    );
  };

  const renderAviso = (aviso: Aviso, compact = false) => (
    <div
      key={aviso.id}
      className={`p-3 rounded-xl border ${
        aviso.urgente
          ? "bg-red-50 border-red-100"
          : "bg-[#ECFDF5] border-emerald-100"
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
        <span className="text-[10px] text-gray-400">
          {timeAgo(aviso.publicado_en)}
        </span>
      </div>
      <p className="font-semibold text-gray-900 mt-0.5 text-sm">{aviso.titulo}</p>
      <p
        className={`text-gray-600 text-xs mt-1 whitespace-pre-line ${
          compact ? "line-clamp-2" : ""
        }`}
      >
        {aviso.contenido}
      </p>
      <p className="text-gray-400 text-[11px] mt-1">
        {fullName(aviso.autor)}
        {aviso.carrera ? ` • ${aviso.carrera.nombre}` : ""}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-800 flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xs md:max-w-sm">
            <button onClick={goToFeedTop} className="flex items-center gap-2 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#065F46] to-emerald-600 flex items-center justify-center shadow-xs overflow-hidden">
                <img
                  src="/coyote.png"
                  alt="Coyote UTT"
                  className="w-8 h-8 object-contain"
                  style={{ mixBlendMode: "multiply" }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xl font-bold tracking-tight text-[#065F46] block leading-none">
                  Coyotegram
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-emerald-800 uppercase">
                  Red Social UTT
                </span>
              </div>
            </button>

            <form onSubmit={handleSearch} className="relative w-full">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value) applySearch("");
                }}
                placeholder="Buscar publicaciones y avisos..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-100 border border-transparent rounded-full focus:bg-white focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 transition outline-none"
              />
            </form>
          </div>

          <nav className="hidden md:flex items-center gap-2 h-full">
            {(
              [
                ["home", "Inicio"],
                ["announcements", "Avisos UTT"],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`h-full px-6 flex items-center gap-2 border-b-2 font-medium text-sm transition ${
                  activeTab === tab
                    ? "border-[#065F46] text-[#065F46] bg-[#ECFDF5]/50"
                    : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/chats"
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-[#ECFDF5] text-gray-700 hover:text-[#065F46] flex items-center justify-center transition"
              aria-label="Mensajes"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </Link>

            <Link
              href="/profile/me"
              className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-gray-100 transition"
              title="Mi perfil"
            >
              <Avatar
                url={perfil?.avatar_url}
                nombre={user.nombre}
                apellidos={user.apellidos}
                size="w-9 h-9 text-xs"
              />
              <span className="hidden lg:inline text-xs font-semibold text-gray-700">
                {user.nombre}
              </span>
            </Link>
          </div>
        </div>

        <div className="md:hidden flex border-t border-gray-100">
          {(
            [
              ["home", "Inicio"],
              ["announcements", "Avisos UTT"],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-sm font-medium border-b-2 ${
                activeTab === tab
                  ? "border-[#065F46] text-[#065F46]"
                  : "border-transparent text-gray-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200">
            <div className="flex flex-col items-center text-center">
              <Avatar
                url={perfil?.avatar_url}
                nombre={user.nombre}
                apellidos={user.apellidos}
                size="w-18 h-18 text-xl mb-3"
              />
              <h2 className="font-bold text-gray-900 text-base leading-tight">
                {fullName(user)}
              </h2>
              <span className="text-xs text-gray-500 mt-0.5 break-all">
                {user.correo_institucional}
              </span>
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
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 shadow-xs border border-gray-200 space-y-1">
            <button
              onClick={goToFeedTop}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#065F46] bg-[#ECFDF5] transition"
            >
              <span className="p-1.5 rounded-lg bg-emerald-100">🏠</span>
              <span>Feed de la Universidad</span>
            </button>
            <Link
              href="/profile/me"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              <span className="p-1.5 rounded-lg bg-gray-100">👤</span>
              <span>Mi perfil</span>
            </Link>
            <Link
              href="/chats"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              <span className="p-1.5 rounded-lg bg-gray-100">💬</span>
              <span>Mensajes</span>
            </Link>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-700 transition"
            >
              <span className="p-1.5 rounded-lg bg-gray-100">🚪</span>
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>

        <section className="col-span-1 lg:col-span-6 space-y-5">
          {activeTab === "home" ? (
            <>
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
                <form onSubmit={handleCreatePost}>
                  <div className="flex items-start gap-3">
                    <Avatar
                      url={perfil?.avatar_url}
                      nombre={user.nombre}
                      apellidos={user.apellidos}
                    />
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
                    <div className="mt-3 flex flex-wrap gap-2">
                      {files.map((f, i) => (
                        <span
                          key={`${f.name}-${i}`}
                          className="flex items-center gap-1 bg-gray-100 rounded-full pl-3 pr-1 py-1 text-xs text-gray-700"
                        >
                          <span className="max-w-[10rem] truncate">{f.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFiles((prev) => prev.filter((_, j) => j !== i))
                            }
                            className="w-5 h-5 rounded-full hover:bg-gray-200 text-gray-500"
                            aria-label={`Quitar ${f.name}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {publishError && (
                    <p className="text-red-500 text-xs mt-2">{publishError}</p>
                  )}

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

              {search && (
                <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                  <span>
                    Resultados para <strong>&quot;{search}&quot;</strong>
                  </span>
                  <button
                    onClick={() => {
                      setSearchInput("");
                      applySearch("");
                    }}
                    className="text-[#065F46] font-semibold hover:underline"
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              )}

              {feedError && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-2xl p-4 flex items-center justify-between">
                  <span>{feedError}</span>
                  <button
                    onClick={reloadFeed}
                    className="font-semibold hover:underline"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {posts.map(renderPost)}

              {!loadingPosts && !feedError && posts.length === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
                  {search
                    ? "No se encontraron publicaciones."
                    : "Aún no hay publicaciones. ¡Sé el primero en publicar!"}
                </div>
              )}

              {loadingPosts && (
                <p className="text-center text-sm text-gray-400 py-4">
                  Cargando publicaciones...
                </p>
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
                <p className="text-center text-sm text-gray-400 py-4">
                  Cargando avisos...
                </p>
              ) : avisos.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
                  No hay avisos por ahora.
                </div>
              ) : (
                avisos.map((a) => renderAviso(a))
              )}
            </div>
          )}
        </section>

        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                Avisos UTT
              </h3>
              {avisos.some((a) => a.urgente) && (
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
              )}
            </div>

            <div className="space-y-3 text-xs">
              {loadingAvisos ? (
                <p className="text-gray-400">Cargando...</p>
              ) : avisos.length === 0 ? (
                <p className="text-gray-400">No hay avisos recientes.</p>
              ) : (
                avisos.slice(0, 3).map((a) => renderAviso(a, true))
              )}
            </div>

            {avisos.length > 3 && (
              <button
                onClick={() => setActiveTab("announcements")}
                className="mt-3 text-xs font-semibold text-[#065F46] hover:underline"
              >
                Ver todos los avisos
              </button>
            )}
          </div>

          <div className="px-2 text-[11px] text-gray-400 space-y-1">
            <p>© 2026 Coyotegram • Universidad Tecnológica de Torreón</p>
          </div>
        </aside>
      </main>
    </div>
  );
}
