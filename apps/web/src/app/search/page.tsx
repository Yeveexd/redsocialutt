"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Avatar from "@/components/Avatar";
import FriendButton from "@/components/FriendButton";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import { useRequireAuth } from "@/components/useRequireAuth";
import {
  apiFetch,
  carreraNombre,
  errorMessage,
  fullName,
  useCurrentRole,
  type Paginated,
  type Post,
  type UserSummary,
} from "@/lib/api";

type Tab = "personas" | "publicaciones";

interface UserResult extends UserSummary {
  matricula: string | null;
  biografia: string | null;
  perfil_privado: boolean;
}

function SearchContent() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  const tab: Tab = params.get("tab") === "publicaciones" ? "publicaciones" : "personas";
  const { user, authenticated } = useRequireAuth();
  const { isAdmin } = useCurrentRole();

  const [input, setInput] = useState(q);
  const [users, setUsers] = useState<UserResult[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [totals, setTotals] = useState({ personas: 0, publicaciones: 0 });
  const [loading, setLoading] = useState(!!q);
  const [error, setError] = useState("");

  const go = (nextQ: string, nextTab: Tab = tab) => {
    const sp = new URLSearchParams();
    if (nextQ) sp.set("q", nextQ);
    if (nextTab !== "personas") sp.set("tab", nextTab);
    router.push(`/search?${sp}`);
  };

  // Mantener la caja de búsqueda alineada con la URL
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    setInput(q);
    setLoading(!!q);
    setError("");
  }

  useEffect(() => {
    if (!authenticated || !q) return;
    let active = true;
    const enc = encodeURIComponent(q);
    Promise.all([
      apiFetch<Paginated<UserResult>>(`/search/usuarios?q=${enc}&limite=30`),
      apiFetch<Paginated<Post>>(`/posts?busqueda=${enc}&limite=20`),
    ])
      .then(([u, p]) => {
        if (!active) return;
        setUsers(u.data);
        setPosts(p.data);
        setTotals({ personas: u.meta.total, publicaciones: p.meta.total });
      })
      .catch((err) => active && setError(errorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [authenticated, q]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <Navbar />
      <main className="max-w-3xl w-full mx-auto px-4 py-6 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(input.trim());
          }}
          className="flex gap-2"
        >
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nombre, matrícula, carrera o texto de una publicación..."
            autoFocus
            className="flex-1 bg-white border border-gray-200 rounded-full px-4 py-2.5 text-sm outline-none focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#065F46] text-white text-sm font-semibold rounded-full hover:bg-emerald-900"
          >
            Buscar
          </button>
        </form>

        {!q ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
            Escribe algo para buscar personas o publicaciones.
          </div>
        ) : (
          <>
            <div className="flex bg-white rounded-2xl border border-gray-200 p-1">
              {(["personas", "publicaciones"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => go(q, t)}
                  className={`flex-1 py-2 text-sm font-semibold rounded-xl capitalize ${
                    tab === t ? "bg-[#ECFDF5] text-[#065F46]" : "text-gray-500"
                  }`}
                >
                  {t} {!loading && `(${totals[t]})`}
                </button>
              ))}
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {loading && <p className="text-center text-sm text-gray-400 py-4">Buscando...</p>}

            {!loading && tab === "personas" && (
              users.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
                  No se encontraron personas para &quot;{q}&quot;.
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                  {users.map((u) => (
                    <div key={u.id} className="p-4 flex items-center gap-3">
                      <Link href={`/profile/${u.id}`}>
                        <Avatar url={u.avatar_url} nombre={u.nombre} apellidos={u.apellidos} size="w-12 h-12" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/profile/${u.id}`} className="font-bold text-sm text-gray-900 hover:underline">
                          {fullName(u)}
                        </Link>
                        {u.perfil_privado && (
                          <span className="ml-2 text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                            Privado
                          </span>
                        )}
                        <p className="text-xs text-gray-500 truncate">
                          {[carreraNombre(u.carrera), u.cuatrimestre ? `${u.cuatrimestre}° cuatrimestre` : null, u.matricula]
                            .filter(Boolean)
                            .join(" • ") || "Estudiante UTT"}
                        </p>
                        {u.biografia && (
                          <p className="text-xs text-gray-600 line-clamp-1 mt-0.5">{u.biografia}</p>
                        )}
                      </div>
                      <FriendButton userId={u.id} compact />
                    </div>
                  ))}
                </div>
              )
            )}

            {!loading && tab === "publicaciones" && (
              posts.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
                  No se encontraron publicaciones para &quot;{q}&quot;.
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((p) => (
                    <PostCard
                      key={p.id}
                      post={p}
                      currentUserId={user.id}
                      isAdmin={isAdmin}
                      onChange={(up) => setPosts((prev) => prev.map((x) => (x.id === up.id ? up : x)))}
                      onDeleted={(id) => setPosts((prev) => prev.filter((x) => x.id !== id))}
                      onShared={() => router.push("/home")}
                    />
                  ))}
                </div>
              )
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchContent />
    </Suspense>
  );
}
