"use client";

import { useEffect, useState } from "react";
import {
  apiFetch,
  errorMessage,
  type FriendshipStatus,
} from "@/lib/api";

/**
 * Botón de amistad según el estado actual:
 * ninguna → Agregar · enviada → Cancelar · recibida → Aceptar/Rechazar · amigos → Eliminar
 */
export default function FriendButton({
  userId,
  initialStatus,
  onChange,
  compact = false,
}: {
  userId: string;
  initialStatus?: FriendshipStatus | null;
  onChange?: (status: FriendshipStatus) => void;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<FriendshipStatus | null>(
    initialStatus ?? null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialStatus) return;
    let active = true;
    apiFetch<FriendshipStatus>(`/friendships/estado/${userId}`)
      .then((s) => active && setStatus(s))
      .catch((err) => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [userId, initialStatus]);

  const refresh = async () => {
    const s = await apiFetch<FriendshipStatus>(`/friendships/estado/${userId}`);
    setStatus(s);
    onChange?.(s);
  };

  const run = async (action: () => Promise<unknown>, confirmMsg?: string) => {
    if (confirmMsg && !confirm(confirmMsg)) return;
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const base = compact
    ? "px-3 py-1.5 text-xs rounded-full"
    : "w-full py-2.5 text-sm rounded-lg";
  const primary = `${base} bg-[#065F46] text-white font-semibold hover:bg-emerald-900 transition disabled:opacity-50`;
  const secondary = `${base} bg-white border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition disabled:opacity-50`;

  if (!status) {
    return (
      <button disabled className={secondary}>
        {error || "..."}
      </button>
    );
  }

  if (!status.puede_enviar && status.estado === "ninguna") {
    return (
      <button
        disabled
        className={secondary}
        title="Ambos usuarios necesitan tener su perfil completo"
      >
        Perfil incompleto
      </button>
    );
  }

  const content = (() => {
    switch (status.estado) {
      case "ninguna":
        return (
          <button
            disabled={busy}
            className={primary}
            onClick={() =>
              run(() =>
                apiFetch("/friendships", {
                  method: "POST",
                  json: { usuario_id: userId },
                }),
              )
            }
          >
            {busy ? "Enviando..." : "Agregar amigo"}
          </button>
        );
      case "enviada":
        return (
          <button
            disabled={busy}
            className={secondary}
            onClick={() =>
              run(
                () =>
                  apiFetch(`/friendships/${status.solicitud_id}`, {
                    method: "DELETE",
                  }),
                "¿Cancelar la solicitud de amistad?",
              )
            }
          >
            {busy ? "Cancelando..." : "Solicitud enviada · Cancelar"}
          </button>
        );
      case "recibida":
        return (
          <div className={`flex gap-2 ${compact ? "" : "w-full"}`}>
            <button
              disabled={busy}
              className={`${primary} flex-1`}
              onClick={() =>
                run(() =>
                  apiFetch(`/friendships/${status.solicitud_id}/aceptar`, {
                    method: "PATCH",
                  }),
                )
              }
            >
              Aceptar
            </button>
            <button
              disabled={busy}
              className={`${secondary} flex-1`}
              onClick={() =>
                run(() =>
                  apiFetch(`/friendships/${status.solicitud_id}/rechazar`, {
                    method: "PATCH",
                  }),
                )
              }
            >
              Rechazar
            </button>
          </div>
        );
      case "amigos":
        return (
          <button
            disabled={busy}
            className={`${secondary} group`}
            onClick={() =>
              run(
                () =>
                  apiFetch(`/friendships/${status.solicitud_id}`, {
                    method: "DELETE",
                  }),
                "¿Eliminar a este usuario de tus amigos?",
              )
            }
          >
            <span className="group-hover:hidden">✓ Amigos</span>
            <span className="hidden group-hover:inline text-red-600">
              Eliminar amigo
            </span>
          </button>
        );
    }
  })();

  return (
    <div className={compact ? "" : "w-full"}>
      {content}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
