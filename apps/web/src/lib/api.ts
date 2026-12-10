"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ---------- Tipos compartidos ----------

export interface SessionUser {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional: string;
  rol_id?: number;
}

export interface UserSummary {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional?: string;
  avatar_url: string | null;
  carrera?: string | { nombre: string } | null;
  cuatrimestre?: number | null;
}

export interface Media {
  id: string;
  tipo: "imagen" | "video";
  url: string;
  mime_type: string;
}

export type ReactionType = "me_gusta";

export interface Post {
  id: string;
  contenido: string | null;
  tipo: string;
  creado_en: string;
  autor: UserSummary & { correo_institucional: string };
  multimedia: Media[];
  reacciones: number;
  me_gusta: number;
  mi_reaccion: ReactionType | null;
  comentarios: number;
  publicacion_origen: Post | null;
  publicacion_origen_id: string | null;
}

export interface Comment {
  id: string;
  publicacion_id: string;
  contenido: string;
  creado_en: string;
  autor: UserSummary;
}

export type FriendshipState = "ninguna" | "enviada" | "recibida" | "amigos";

export interface FriendshipStatus {
  usuario_id: string;
  estado: FriendshipState;
  solicitud_id: string | null;
  puede_enviar: boolean;
}

export interface FriendRequest {
  id: string;
  estado: string;
  creado_en: string;
  otro_usuario: UserSummary;
}

export interface Paginated<T> {
  data: T[];
  meta: { pagina: number; limite: number; total: number; total_paginas: number };
}

export type ReportTargetType =
  | "cuenta"
  | "publicacion"
  | "comentario"
  | "conversacion"
  | "grupo";

export interface Aviso {
  id: string;
  titulo: string;
  contenido: string;
  categoria: string;
  urgente: boolean;
  alcance?: string;
  carrera_id?: number | null;
  cuatrimestre?: number | null;
  publicado_en: string;
  autor: { id?: string; nombre: string; apellidos: string };
  carrera: { id?: number; nombre: string } | null;
}

export interface CurrentUserInfo {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional: string;
  estado: string;
  rol_id: number;
  rol: string;
}

// ---------- Sesión ----------

const SESSION_EVENT = "coyotegram:session";

const subscribeSession = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(SESSION_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SESSION_EVENT, cb);
  };
};

const useStorageItem = (key: string) =>
  useSyncExternalStore(
    subscribeSession,
    () => localStorage.getItem(key),
    () => undefined,
  );

/**
 * Sesión guardada en localStorage.
 * `undefined` mientras no se ha leído (render del servidor), `null` si no hay sesión.
 */
export function useSession() {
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

  const ready = token !== undefined && user !== undefined;
  return {
    ready,
    token: token ?? null,
    user: user ?? null,
    authenticated: ready && !!token && !!user,
  };
}

export function saveSession(token: string, user: SessionUser) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function useCurrentRole() {
  const { authenticated, user } = useSession();
  const [info, setInfo] = useState<{ userId: string; rol: string | null } | null>(null);

  useEffect(() => {
    if (!authenticated || !user?.id) return;
    let active = true;
    const uid = user.id;
    apiFetch<CurrentUserInfo>("/user/me")
      .then((me) => {
        if (active) setInfo({ userId: me.id, rol: me.rol });
      })
      .catch(() => {
        if (active) setInfo({ userId: uid, rol: null });
      });
    return () => {
      active = false;
    };
  }, [authenticated, user?.id]);

  const current = authenticated && info?.userId === user?.id ? info : null;
  return {
    rol: current?.rol ?? null,
    isAdmin: current?.rol === "administrador",
    roleLoaded: !authenticated || current !== null,
  };
}

// ---------- Fetch ----------

export class UnauthorizedError extends Error {
  constructor() {
    super("Tu sesión expiró. Inicia sesión de nuevo.");
  }
}

/** fetch a la API con el token de la sesión. Lanza UnauthorizedError en 401. */
export async function apiFetch<T = unknown>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, ...rest } = init;
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: Record<string, string> = {
    ...((rest.headers as Record<string, string>) ?? {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (res.status === 401) {
    clearSession();
    throw new UnauthorizedError();
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const msg = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message;
    throw new Error(msg || `Error ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Ocurrió un error";

// ---------- Formato ----------

export const initials = (nombre?: string, apellidos?: string) =>
  `${nombre?.[0] ?? ""}${apellidos?.[0] ?? ""}`.toUpperCase() || "?";

export const fullName = (a: { nombre: string; apellidos: string }) =>
  `${a.nombre} ${a.apellidos}`.trim();

export const username = (correo?: string) => correo?.split("@")[0] ?? "";

export const carreraNombre = (c: UserSummary["carrera"]) =>
  typeof c === "string" ? c : (c?.nombre ?? null);

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
export function timeAgo(iso: string) {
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

export const profileHref = (userId: string, currentUserId?: string | null) =>
  userId === currentUserId ? "/profile/me" : `/profile/${userId}`;
