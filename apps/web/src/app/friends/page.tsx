"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import Navbar from "@/components/Navbar";
import { useRequireAuth } from "@/components/useRequireAuth";
import {
  apiFetch,
  carreraNombre,
  errorMessage,
  fullName,
  timeAgo,
  type FriendRequest,
  type UserSummary,
} from "@/lib/api";

type Tab = "recibidas" | "amigos" | "enviadas";

interface Friend {
  solicitud_id: string;
  desde: string | null;
  usuario: UserSummary;
}

function UserRow({
  u,
  meta,
  children,
}: {
  u: UserSummary;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 flex items-center gap-3">
      <Link href={`/profile/${u.id}`}>
        <Avatar url={u.avatar_url} nombre={u.nombre} apellidos={u.apellidos} size="w-12 h-12" />
      </Link>
      <div className="flex-1 min-w-0">
        <Link href={`/profile/${u.id}`} className="font-bold text-sm text-gray-900 hover:underline">
          {fullName(u)}
        </Link>
        <p className="text-xs text-gray-500 truncate">
          {[carreraNombre(u.carrera), meta].filter(Boolean).join(" • ") || "Estudiante UTT"}
        </p>
      </div>
      <div className="flex gap-2 shrink-0">{children}</div>
    </div>
  );
}

export default function FriendsPage() {
  const router = useRouter();
  const { user, authenticated } = useRequireAuth();
  const [tab, setTab] = useState<Tab>("recibidas");
  const [received, setReceived] = useState<FriendRequest[]>([]);
  const [sent, setSent] = useState<FriendRequest[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    Promise.all([
      apiFetch<{ data: FriendRequest[] }>("/friendships/solicitudes"),
      apiFetch<{ data: FriendRequest[] }>("/friendships/solicitudes/enviadas"),
      apiFetch<{ data: Friend[] }>("/friendships"),
    ])
      .then(([r, s, f]) => {
        if (!active) return;
        setReceived(r.data);
        setSent(s.data);
        setFriends(f.data);
      })
      .catch((err) => active && setError(errorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [authenticated, reloadKey]);

  const act = async (id: string, fn: () => Promise<unknown>, confirmMsg?: string) => {
    if (confirmMsg && !confirm(confirmMsg)) return;
    setBusyId(id);
    setError("");
    try {
      await fn();
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const message = async (userId: string) => {
    try {
      const chat = await apiFetch<{ id: string }>("/chats/privado", {
        method: "POST",
        json: { usuario_id: userId },
      });
      router.push(`/chats?chat=${chat.id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!user) return null;

  const primary =
    "px-3 py-1.5 text-xs rounded-full bg-[#065F46] text-white font-semibold hover:bg-emerald-900 disabled:opacity-50";
  const secondary =
    "px-3 py-1.5 text-xs rounded-full border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50";

  const tabs: [Tab, string, number][] = [
    ["recibidas", "Solicitudes", received.length],
    ["amigos", "Amigos", friends.length],
    ["enviadas", "Enviadas", sent.length],
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <Navbar />
      <main className="max-w-3xl w-full mx-auto px-4 py-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Amigos</h1>
          <Link href="/search" className="text-sm font-semibold text-[#065F46] hover:underline">
            + Buscar compañeros
          </Link>
        </div>

        <div className="flex bg-white rounded-2xl border border-gray-200 p-1">
          {tabs.map(([t, label, count]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl ${
                tab === t ? "bg-[#ECFDF5] text-[#065F46]" : "text-gray-500"
              }`}
            >
              {label}
              {!loading && count > 0 && (
                <span
                  className={`ml-1.5 px-1.5 rounded-full text-[11px] ${
                    t === "recibidas" ? "bg-red-600 text-white" : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {loading ? (
          <p className="text-center text-sm text-gray-400 py-4">Cargando...</p>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
            {tab === "recibidas" &&
              (received.length === 0 ? (
                <p className="p-8 text-center text-sm text-gray-500">No tienes solicitudes pendientes.</p>
              ) : (
                received.map((r) => (
                  <UserRow key={r.id} u={r.otro_usuario} meta={timeAgo(r.creado_en)}>
                    <button
                      disabled={busyId === r.id}
                      className={primary}
                      onClick={() => act(r.id, () => apiFetch(`/friendships/${r.id}/aceptar`, { method: "PATCH" }))}
                    >
                      Aceptar
                    </button>
                    <button
                      disabled={busyId === r.id}
                      className={secondary}
                      onClick={() => act(r.id, () => apiFetch(`/friendships/${r.id}/rechazar`, { method: "PATCH" }))}
                    >
                      Rechazar
                    </button>
                  </UserRow>
                ))
              ))}

            {tab === "amigos" &&
              (friends.length === 0 ? (
                <p className="p-8 text-center text-sm text-gray-500">
                  Aún no tienes amigos.{" "}
                  <Link href="/search" className="text-[#065F46] font-semibold hover:underline">
                    Busca compañeros
                  </Link>
                </p>
              ) : (
                friends.map((f) => (
                  <UserRow
                    key={f.solicitud_id}
                    u={f.usuario}
                    meta={f.desde ? `Amigos ${timeAgo(f.desde)}` : undefined}
                  >
                    <button className={primary} onClick={() => message(f.usuario.id)}>
                      Mensaje
                    </button>
                    <button
                      disabled={busyId === f.solicitud_id}
                      className={secondary}
                      onClick={() =>
                        act(
                          f.solicitud_id,
                          () => apiFetch(`/friendships/${f.solicitud_id}`, { method: "DELETE" }),
                          `¿Eliminar a ${fullName(f.usuario)} de tus amigos?`,
                        )
                      }
                    >
                      Eliminar
                    </button>
                  </UserRow>
                ))
              ))}

            {tab === "enviadas" &&
              (sent.length === 0 ? (
                <p className="p-8 text-center text-sm text-gray-500">No tienes solicitudes enviadas pendientes.</p>
              ) : (
                sent.map((s) => (
                  <UserRow key={s.id} u={s.otro_usuario} meta={`Enviada ${timeAgo(s.creado_en)}`}>
                    <button
                      disabled={busyId === s.id}
                      className={secondary}
                      onClick={() =>
                        act(s.id, () => apiFetch(`/friendships/${s.id}`, { method: "DELETE" }), "¿Cancelar la solicitud?")
                      }
                    >
                      Cancelar
                    </button>
                  </UserRow>
                ))
              ))}
          </div>
        )}
      </main>
    </div>
  );
}
