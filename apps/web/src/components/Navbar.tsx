"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Avatar from "./Avatar";
import {
  apiFetch,
  clearSession,
  fullName,
  timeAgo,
  useCurrentRole,
  useSession,
  type Aviso,
} from "@/lib/api";
import {
  disconnectAnnouncementsSocket,
  disconnectSocket,
  getAnnouncementsSocket,
} from "@/lib/socket";

interface Notificacion {
  id: string;
  tipo: string;
  leida: boolean;
  creado_en: string;
  actor: { id: string; nombre: string; apellidos: string; avatar_url: string | null } | null;
  aviso: { id: string; titulo: string } | null;
  publicacion: { id: string; contenido: string | null } | null;
}

const NOTIF_TEXT: Record<string, string> = {
  comentario: "comentó tu publicación",
  me_gusta: "le dio aullido a tu publicación",
  compartido: "compartió tu publicación",
  solicitud_amistad: "te envió una solicitud de amistad",
  aviso: "publicó un aviso",
};

const POLL_MS = 30_000;

const NAV_LINKS = [
  { href: "/home", label: "Inicio", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { href: "/friends", label: "Amigos", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
  { href: "/chats", label: "Mensajes", icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" },
] as const;

function Icon({ d, className = "w-5 h-5" }: { d: string; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
    </svg>
  );
}

function Badge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, authenticated } = useSession();
  const { isAdmin } = useCurrentRole();
  const onAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notificacion[]>([]);
  const [unread, setUnread] = useState(0);
  const [requests, setRequests] = useState(0);
  const [liveAviso, setLiveAviso] = useState<Aviso | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    apiFetch<{ avatar_url: string | null }>(`/profiles/${userId}`)
      .then((d) => setAvatarUrl(d.avatar_url ?? null))
      .catch(() => {});
  }, [userId]);

  const refreshCounts = useCallback(() => {
    apiFetch<{ no_leidas: number }>("/notifications/no-leidas")
      .then((d) => setUnread(d.no_leidas))
      .catch(() => {});
    apiFetch<{ total: number }>("/friendships/solicitudes")
      .then((d) => setRequests(d.total))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    refreshCounts();
    const id = setInterval(refreshCounts, POLL_MS);

    const socket = getAnnouncementsSocket();
    const onAviso = (aviso: Aviso) => {
      refreshCounts();
      if (aviso?.autor?.id !== userId) {
        setLiveAviso(aviso);
      }
    };
    socket.on("aviso:publicado", onAviso);

    return () => {
      clearInterval(id);
      socket.off("aviso:publicado", onAviso);
    };
  }, [authenticated, refreshCounts, userId]);

  // Cerrar menús al hacer clic fuera
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const toggleNotifs = async () => {
    const opening = !notifOpen;
    setNotifOpen(opening);
    setMenuOpen(false);
    if (!opening) return;
    try {
      const d = await apiFetch<{ data: Notificacion[] }>("/notifications?limite=15");
      setNotifs(d.data);
    } catch {
      /* se ignora: el dropdown muestra la lista vacía */
    }
  };

  const markAllRead = async () => {
    await apiFetch("/notifications/leer-todas", { method: "PATCH" }).catch(() => {});
    setNotifs((prev) => prev.map((n) => ({ ...n, leida: true })));
    setUnread(0);
  };

  const openNotif = async (n: Notificacion) => {
    setNotifOpen(false);
    if (!n.leida) {
      apiFetch(`/notifications/${n.id}/leer`, { method: "PATCH" }).catch(() => {});
      setUnread((u) => Math.max(0, u - 1));
      setNotifs((prev) => prev.map((x) => (x.id === n.id ? { ...x, leida: true } : x)));
    }
    if (n.tipo === "solicitud_amistad") router.push("/friends");
    else if (n.tipo === "aviso") router.push("/home?tab=avisos");
    else if (n.publicacion) router.push(`/post/${n.publicacion.id}`);
    else if (n.actor) router.push(`/profile/${n.actor.id}`);
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const logout = async () => {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    disconnectSocket();
    disconnectAnnouncementsSocket();
    clearSession();
    router.replace("/login");
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0 max-w-md">
          <Link href="/home" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#065F46] to-emerald-600 flex items-center justify-center shadow-xs overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/coyote.png"
                alt="Coyote UTT"
                className="w-8 h-8 object-contain"
                style={{ mixBlendMode: "multiply" }}
              />
            </div>
            <div className="hidden sm:block">
              <span className="text-xl font-bold tracking-tight text-[#065F46] block leading-none">
                Coyotegram
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-emerald-800 uppercase">
                Red Social UTT
              </span>
            </div>
          </Link>

          <form onSubmit={onSearch} className="relative w-full min-w-0">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Icon d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" className="w-4 h-4" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar personas o publicaciones..."
              aria-label="Buscar"
              className="w-full pl-9 pr-3 py-2 text-sm bg-gray-100 border border-transparent rounded-full focus:bg-white focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 transition outline-none"
            />
          </form>
        </div>

        <nav className="hidden md:flex items-center gap-1 h-full">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`relative h-full px-5 flex items-center gap-2 border-b-2 font-medium text-sm transition ${
                isActive(l.href)
                  ? "border-[#065F46] text-[#065F46] bg-[#ECFDF5]/50"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              <span className="relative">
                <Icon d={l.icon} />
                {l.href === "/friends" && <Badge count={requests} />}
              </span>
              <span className="hidden lg:inline">{l.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <Link
              href={onAdminPage ? "/home" : "/admin"}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shadow-xs ${
                onAdminPage
                  ? "bg-gray-900 text-white hover:bg-gray-800"
                  : "bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200"
              }`}
            >
              <span>{onAdminPage ? "← Vista usuario" : "🛡️ Panel Admin"}</span>
            </Link>
          )}
          <div className="relative" ref={notifRef}>
            <button
              onClick={toggleNotifs}
              className="relative w-10 h-10 rounded-full bg-gray-100 hover:bg-[#ECFDF5] text-gray-700 hover:text-[#065F46] flex items-center justify-center transition"
              aria-label="Notificaciones"
            >
              <Icon d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              <Badge count={unread} />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-gray-100 py-3 z-50">
                <div className="px-4 pb-2 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-bold text-gray-800 text-sm">Notificaciones</h3>
                  {notifs.some((n) => !n.leida) && (
                    <button
                      onClick={markAllRead}
                      className="text-xs text-emerald-800 font-semibold hover:underline"
                    >
                      Marcar leídas
                    </button>
                  )}
                </div>
                <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <p className="p-4 text-xs text-gray-400 text-center">
                      No tienes notificaciones.
                    </p>
                  ) : (
                    notifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => openNotif(n)}
                        className={`w-full text-left p-3 hover:bg-gray-50 flex gap-3 text-xs transition ${
                          n.leida ? "" : "bg-emerald-50/60"
                        }`}
                      >
                        <Avatar
                          url={n.actor?.avatar_url}
                          nombre={n.actor?.nombre ?? "U"}
                          apellidos={n.actor?.apellidos ?? "T"}
                          size="w-8 h-8 text-[10px]"
                        />
                        <div className="min-w-0">
                          <p className="text-gray-800">
                            <span className="font-bold">
                              {n.actor ? fullName(n.actor) : "UTT"}
                            </span>{" "}
                            {NOTIF_TEXT[n.tipo] ?? n.tipo}
                            {n.aviso ? `: ${n.aviso.titulo}` : ""}
                          </p>
                          <p className="text-gray-400 mt-0.5">{timeAgo(n.creado_en)}</p>
                        </div>
                        {!n.leida && (
                          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0 mt-1" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => {
                setMenuOpen(!menuOpen);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 pl-1 pr-2 lg:pr-3 py-1 rounded-full hover:bg-gray-100 transition"
              aria-label="Menú de cuenta"
            >
              <Avatar
                url={avatarUrl}
                nombre={user?.nombre}
                apellidos={user?.apellidos}
                size="w-9 h-9 text-xs"
              />
              <span className="hidden lg:inline text-xs font-semibold text-gray-700 max-w-24 truncate">
                {user?.nombre}
              </span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-sm">
                <Link href="/profile/me" className="block px-4 py-2 hover:bg-gray-50" onClick={() => setMenuOpen(false)}>
                  Mi perfil
                </Link>
                <Link href="/setup-profile" className="block px-4 py-2 hover:bg-gray-50" onClick={() => setMenuOpen(false)}>
                  Editar perfil
                </Link>
                <Link href="/friends" className="block px-4 py-2 hover:bg-gray-50" onClick={() => setMenuOpen(false)}>
                  Amigos y solicitudes
                </Link>
                {isAdmin && (
                  <Link
                    href={onAdminPage ? "/home" : "/admin"}
                    className="block px-4 py-2 font-semibold text-amber-800 bg-amber-50/70 hover:bg-amber-100/80 border-t border-gray-100 mt-1"
                    onClick={() => setMenuOpen(false)}
                  >
                    {onAdminPage ? "← Cambiar a vista usuario" : "🛡️ Panel de administrador"}
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 border-t border-gray-100 mt-1"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navegación móvil */}
      <nav className="md:hidden flex border-t border-gray-100">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex-1 py-2 flex flex-col items-center text-[11px] font-medium border-b-2 ${
              isActive(l.href)
                ? "border-[#065F46] text-[#065F46]"
                : "border-transparent text-gray-500"
            }`}
          >
            <span className="relative">
              <Icon d={l.icon} />
              {l.href === "/friends" && <Badge count={requests} />}
            </span>
            {l.label}
          </Link>
        ))}
        {isAdmin && (
          <Link
            href={onAdminPage ? "/home" : "/admin"}
            className={`flex-1 py-2 flex flex-col items-center text-[11px] font-bold border-b-2 ${
              onAdminPage
                ? "border-amber-600 text-amber-800"
                : "border-transparent text-amber-700"
            }`}
          >
            <span className="text-base leading-5">🛡️</span>
            {onAdminPage ? "Usuario" : "Admin"}
          </Link>
        )}
      </nav>

      {liveAviso && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-white border border-emerald-200 shadow-xl rounded-2xl p-4 flex items-start gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${liveAviso.urgente ? "bg-red-100 text-red-700" : "bg-[#ECFDF5] text-[#065F46]"}`}>
            📢
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-[10px] font-bold uppercase tracking-wider ${liveAviso.urgente ? "text-red-700" : "text-[#065F46]"}`}>
              {liveAviso.urgente ? "Aviso oficial urgente" : "Nuevo aviso oficial"}
            </p>
            <p className="text-sm font-bold text-gray-900 truncate">{liveAviso.titulo}</p>
            <p className="text-xs text-gray-600 line-clamp-2 mt-0.5">{liveAviso.contenido}</p>
            <div className="flex items-center gap-3 mt-2">
              <Link
                href="/home?tab=avisos"
                onClick={() => setLiveAviso(null)}
                className="text-xs font-bold text-[#065F46] hover:underline"
              >
                Ver avisos →
              </Link>
              <button
                onClick={() => setLiveAviso(null)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
