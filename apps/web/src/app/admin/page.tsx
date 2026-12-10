"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import Navbar from "@/components/Navbar";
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
} from "@/lib/api";

type AdminTab = "reportes" | "publicaciones" | "cuentas" | "avisos";

interface ReportStats {
  total_pendientes: number;
  cuentas: number;
  conversaciones: number;
  publicaciones: number;
  comentarios: number;
  grupos: number;
}

interface ReportUser {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional: string;
  estado: string;
  avatar_url: string | null;
}

interface ReportItem {
  id: string;
  tipo_objetivo: "cuenta" | "publicacion" | "comentario" | "conversacion" | "grupo";
  motivo: string;
  descripcion: string | null;
  estado: "pendiente" | "en_revision" | "resuelto" | "descartado";
  creado_en: string;
  resuelto_en: string | null;
  reportante: ReportUser | null;
  revisado_por: { id: string; nombre: string; apellidos: string } | null;
  usuario_reportado: ReportUser | null;
  publicacion: {
    id: string;
    contenido: string | null;
    tipo: string;
    creado_en: string;
    eliminada_en: string | null;
    autor: ReportUser | null;
    multimedia: { id: string; tipo: string; mime_type: string; url: string }[];
  } | null;
  comentario: {
    id: string;
    contenido: string;
    publicacion_id: string;
    creado_en: string;
    eliminado_en: string | null;
    autor: ReportUser | null;
  } | null;
  grupo: { id: string; nombre: string; tipo: string } | null;
  chat_reportado: {
    id: string;
    tipo: string;
    nombre: string | null;
    creado_en: string;
    miembros: (ReportUser & { rol: string })[];
    mensajes_recientes: {
      id: string;
      contenido: string | null;
      enviado_en: string;
      remitente: { id: string; nombre: string; apellidos: string };
    }[];
  } | null;
}

interface AdminUserRow {
  id: string;
  nombre: string;
  apellidos: string;
  correo_institucional: string;
  estado: string;
  rol: string;
  creado_en: string;
  ultimo_acceso: string | null;
  avatar_url: string | null;
  matricula: string | null;
  carrera: string | null;
  cuatrimestre: number | null;
  publicaciones: number;
  reportes_recibidos: number;
  sanciones_activas: number;
}

interface Carrera {
  id: number;
  nombre: string;
  edificio: string;
}

const TIPO_BADGE: Record<string, { label: string; cls: string }> = {
  cuenta: { label: "Cuenta", cls: "bg-purple-100 text-purple-800" },
  publicacion: { label: "Publicación", cls: "bg-blue-100 text-blue-800" },
  comentario: { label: "Comentario", cls: "bg-cyan-100 text-cyan-800" },
  conversacion: { label: "Conversación", cls: "bg-indigo-100 text-indigo-800" },
  grupo: { label: "Grupo", cls: "bg-teal-100 text-teal-800" },
};

const ESTADO_BADGE: Record<string, { label: string; cls: string }> = {
  pendiente: { label: "Pendiente", cls: "bg-amber-100 text-amber-800" },
  en_revision: { label: "En revisión", cls: "bg-sky-100 text-sky-800" },
  resuelto: { label: "Resuelto", cls: "bg-emerald-100 text-emerald-800" },
  descartado: { label: "Descartado", cls: "bg-gray-100 text-gray-600" },
};

export default function AdminPage() {
  const { user, authenticated } = useRequireAuth();
  const { isAdmin, roleLoaded } = useCurrentRole();

  const [tab, setTab] = useState<AdminTab>("reportes");

  // Reportes
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [reportTipoFilter, setReportTipoFilter] = useState<string>("");
  const [reportEstadoFilter, setReportEstadoFilter] = useState<string>("");
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportError, setReportError] = useState("");
  const [busyReportId, setBusyReportId] = useState<string | null>(null);

  // Publicaciones
  const [posts, setPosts] = useState<Post[]>([]);
  const [postQuery, setPostQuery] = useState("");
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postError, setPostError] = useState("");
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);

  // Cuentas
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userQuery, setUserQuery] = useState("");
  const [userEstadoFilter, setUserEstadoFilter] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userError, setUserError] = useState("");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // Avisos oficiales
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [loadingAvisos, setLoadingAvisos] = useState(false);
  const [avisoError, setAvisoError] = useState("");
  const [avisoSuccess, setAvisoSuccess] = useState("");
  const [sendingAviso, setSendingAviso] = useState(false);
  const [avisoForm, setAvisoForm] = useState({
    titulo: "",
    contenido: "",
    categoria: "administrativo" as "academico" | "administrativo" | "evento",
    alcance: "general" as "general" | "carrera" | "grado",
    carrera_id: "",
    cuatrimestre: "1",
    urgente: false,
  });

  const loadStats = useCallback(async () => {
    try {
      const s = await apiFetch<ReportStats>("/reports/stats");
      setStats(s);
    } catch {
      /* ignore */
    }
  }, []);

  const loadReports = useCallback(async () => {
    setLoadingReports(true);
    setReportError("");
    try {
      const params = new URLSearchParams({ limite: "50" });
      if (reportTipoFilter) params.set("tipo", reportTipoFilter);
      if (reportEstadoFilter) params.set("estado", reportEstadoFilter);
      const res = await apiFetch<Paginated<ReportItem>>(`/reports?${params}`);
      setReports(res.data);
    } catch (err) {
      setReportError(errorMessage(err));
    } finally {
      setLoadingReports(false);
    }
  }, [reportTipoFilter, reportEstadoFilter]);

  const loadPosts = useCallback(async (search: string) => {
    setLoadingPosts(true);
    setPostError("");
    try {
      const params = new URLSearchParams({ limite: "30" });
      if (search.trim()) params.set("busqueda", search.trim());
      const res = await apiFetch<Paginated<Post>>(`/posts?${params}`);
      setPosts(res.data);
    } catch (err) {
      setPostError(errorMessage(err));
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  const loadUsers = useCallback(async (search: string, estado: string) => {
    setLoadingUsers(true);
    setUserError("");
    try {
      const params = new URLSearchParams({ limite: "30" });
      if (search.trim()) params.set("q", search.trim());
      if (estado) params.set("estado", estado);
      const res = await apiFetch<Paginated<AdminUserRow>>(`/sanctions/users?${params}`);
      setUsers(res.data);
    } catch (err) {
      setUserError(errorMessage(err));
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated || !isAdmin) return;
    let active = true;

    apiFetch<ReportStats>("/reports/stats")
      .then((s) => active && setStats(s))
      .catch(() => {});

    const params = new URLSearchParams({ limite: "50" });
    if (reportTipoFilter) params.set("tipo", reportTipoFilter);
    if (reportEstadoFilter) params.set("estado", reportEstadoFilter);

    apiFetch<Paginated<ReportItem>>(`/reports?${params}`)
      .then((res) => {
        if (!active) return;
        setReports(res.data);
        setReportError("");
      })
      .catch((err) => active && setReportError(errorMessage(err)))
      .finally(() => active && setLoadingReports(false));

    return () => {
      active = false;
    };
  }, [authenticated, isAdmin, reportTipoFilter, reportEstadoFilter]);

  useEffect(() => {
    if (!authenticated || !isAdmin) return;
    let active = true;
    Promise.all([
      apiFetch<Paginated<Aviso>>("/announcements?incluir_todos=true&limite=50"),
      apiFetch<{ data: Carrera[] }>("/careers"),
    ])
      .then(([avRes, carRes]) => {
        if (!active) return;
        setAvisos(avRes.data);
        setCarreras(carRes.data);
        setAvisoError("");
      })
      .catch((err) => active && setAvisoError(errorMessage(err)))
      .finally(() => active && setLoadingAvisos(false));
    return () => {
      active = false;
    };
  }, [authenticated, isAdmin]);

  useEffect(() => {
    if (!authenticated || !isAdmin || tab !== "publicaciones") return;
    let active = true;
    const params = new URLSearchParams({ limite: "30" });
    if (postQuery.trim()) params.set("busqueda", postQuery.trim());
    apiFetch<Paginated<Post>>(`/posts?${params}`)
      .then((res) => {
        if (!active) return;
        setPosts(res.data);
        setPostError("");
      })
      .catch((err) => active && setPostError(errorMessage(err)))
      .finally(() => active && setLoadingPosts(false));
    return () => {
      active = false;
    };
  }, [authenticated, isAdmin, tab, postQuery]);

  useEffect(() => {
    if (!authenticated || !isAdmin || tab !== "cuentas") return;
    let active = true;
    const params = new URLSearchParams({ limite: "30" });
    if (userQuery.trim()) params.set("q", userQuery.trim());
    if (userEstadoFilter) params.set("estado", userEstadoFilter);
    apiFetch<Paginated<AdminUserRow>>(`/sanctions/users?${params}`)
      .then((res) => {
        if (!active) return;
        setUsers(res.data);
        setUserError("");
      })
      .catch((err) => active && setUserError(errorMessage(err)))
      .finally(() => active && setLoadingUsers(false));
    return () => {
      active = false;
    };
  }, [authenticated, isAdmin, tab, userQuery, userEstadoFilter]);

  const updateReportStatus = async (
    id: string,
    estado: ReportItem["estado"],
  ) => {
    setBusyReportId(id);
    setReportError("");
    try {
      const updated = await apiFetch<ReportItem>(`/reports/${id}`, {
        method: "PATCH",
        json: { estado },
      });
      setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
      loadStats();
    } catch (err) {
      setReportError(errorMessage(err));
    } finally {
      setBusyReportId(null);
    }
  };

  const deletePostFromReport = async (report: ReportItem) => {
    if (!report.publicacion) return;
    if (!confirm("¿Eliminar esta publicación permanentemente del feed?")) return;
    setBusyReportId(report.id);
    try {
      await apiFetch(`/posts/${report.publicacion.id}`, { method: "DELETE" });
      await apiFetch(`/reports/${report.id}`, {
        method: "PATCH",
        json: { estado: "resuelto" },
      });
      await Promise.all([loadReports(), loadStats()]);
    } catch (err) {
      setReportError(errorMessage(err));
    } finally {
      setBusyReportId(null);
    }
  };

  const deleteCommentFromReport = async (report: ReportItem) => {
    if (!report.comentario) return;
    if (!confirm("¿Eliminar este comentario?")) return;
    setBusyReportId(report.id);
    try {
      await apiFetch(`/comments/${report.comentario.id}`, { method: "DELETE" });
      await apiFetch(`/reports/${report.id}`, {
        method: "PATCH",
        json: { estado: "resuelto" },
      });
      await Promise.all([loadReports(), loadStats()]);
    } catch (err) {
      setReportError(errorMessage(err));
    } finally {
      setBusyReportId(null);
    }
  };

  const deletePostDirect = async (postId: string) => {
    if (!confirm("¿Eliminar esta publicación directamente?")) return;
    setDeletingPostId(postId);
    setPostError("");
    try {
      await apiFetch(`/posts/${postId}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setPostError(errorMessage(err));
    } finally {
      setDeletingPostId(null);
    }
  };

  const suspendUser = async (
    targetUserId: string,
    reporteId?: string,
  ) => {
    const motivo = prompt("Motivo de la suspensión:", "Incumplimiento de normas de la comunidad");
    if (!motivo?.trim()) return;
    setBusyUserId(targetUserId);
    try {
      await apiFetch("/sanctions", {
        method: "POST",
        json: {
          usuario_id: targetUserId,
          tipo: "suspension",
          motivo: motivo.trim(),
          reporte_id: reporteId,
        },
      });
      if (tab === "cuentas") await loadUsers(userQuery, userEstadoFilter);
      await Promise.all([loadReports(), loadStats()]);
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setBusyUserId(null);
    }
  };

  const reactivateUser = async (targetUserId: string) => {
    if (!confirm("¿Reactivar esta cuenta?")) return;
    setBusyUserId(targetUserId);
    try {
      await apiFetch(`/sanctions/users/${targetUserId}/activar`, {
        method: "PATCH",
      });
      if (tab === "cuentas") await loadUsers(userQuery, userEstadoFilter);
      await loadReports();
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleCreateAviso = async (e: React.FormEvent) => {
    e.preventDefault();
    setAvisoError("");
    setAvisoSuccess("");

    if (!avisoForm.titulo.trim() || !avisoForm.contenido.trim()) {
      setAvisoError("El título y el contenido son obligatorios");
      return;
    }
    if (avisoForm.alcance !== "general" && !avisoForm.carrera_id) {
      setAvisoError("Selecciona una carrera");
      return;
    }

    setSendingAviso(true);
    try {
      const payload: Record<string, unknown> = {
        titulo: avisoForm.titulo.trim(),
        contenido: avisoForm.contenido.trim(),
        categoria: avisoForm.categoria,
        alcance: avisoForm.alcance,
        urgente: avisoForm.urgente,
      };
      if (avisoForm.alcance !== "general") {
        payload.carrera_id = Number(avisoForm.carrera_id);
      }
      if (avisoForm.alcance === "grado") {
        payload.cuatrimestre = Number(avisoForm.cuatrimestre);
      }

      const created = await apiFetch<Aviso>("/announcements", {
        method: "POST",
        json: payload,
      });

      setAvisos((prev) => [created, ...prev]);
      setAvisoForm({
        titulo: "",
        contenido: "",
        categoria: "administrativo",
        alcance: "general",
        carrera_id: "",
        cuatrimestre: "1",
        urgente: false,
      });
      setAvisoSuccess(
        "Aviso oficial publicado. Los usuarios destinatarios recibirán la notificación.",
      );
    } catch (err) {
      setAvisoError(errorMessage(err));
    } finally {
      setSendingAviso(false);
    }
  };

  const deleteAviso = async (id: string) => {
    if (!confirm("¿Eliminar este aviso oficial?")) return;
    try {
      await apiFetch(`/announcements/${id}`, { method: "DELETE" });
      setAvisos((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setAvisoError(errorMessage(err));
    }
  };

  if (!user || !roleLoaded) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
          Verificando permisos de administrador...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center text-2xl">
            🔒
          </div>
          <h1 className="text-lg font-bold text-gray-900">Acceso restringido</h1>
          <p className="text-sm text-gray-500 max-w-md">
            Esta sección es exclusiva para cuentas con rol de administrador.
          </p>
          <Link
            href="/home"
            className="px-5 py-2.5 bg-[#065F46] text-white text-sm font-semibold rounded-full hover:bg-emerald-900 transition"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                ADMINISTRADOR
              </span>
              <h1 className="text-xl font-bold text-gray-900">
                Panel de Administración
              </h1>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Gestiona reportes de cuentas, publicaciones y conversaciones, modera contenido y emite avisos oficiales UTT.
            </p>
          </div>

          <Link
            href="/home"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 transition shrink-0"
          >
            ← Volver a vista usuario
          </Link>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">Reportes pendientes</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">
              {stats?.total_pendientes ?? "—"}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">Cuentas reportadas</p>
            <p className="text-2xl font-bold text-purple-700 mt-1">
              {stats?.cuentas ?? "—"}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">Posts y comentarios</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">
              {stats ? stats.publicaciones + stats.comentarios : "—"}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">Conversaciones reportadas</p>
            <p className="text-2xl font-bold text-indigo-700 mt-1">
              {stats?.conversaciones ?? "—"}
            </p>
          </div>
        </div>

        {/* Navegación por pestañas */}
        <div className="flex flex-wrap gap-2 bg-white rounded-2xl border border-gray-200 p-1.5">
          {(
            [
              ["reportes", "🚨 Reportes"],
              ["publicaciones", "📝 Publicaciones"],
              ["cuentas", "👥 Cuentas"],
              ["avisos", "📢 Avisos oficiales"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition ${
                tab === key
                  ? "bg-[#065F46] text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: REPORTES */}
        {tab === "reportes" && (
          <section className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  ["", "Todos los tipos"],
                  ["cuenta", "Cuentas"],
                  ["publicacion", "Publicaciones"],
                  ["comentario", "Comentarios"],
                  ["conversacion", "Conversaciones"],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setReportTipoFilter(val)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      reportTipoFilter === val
                        ? "bg-[#065F46] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <select
                value={reportEstadoFilter}
                onChange={(e) => setReportEstadoFilter(e.target.value)}
                className="ml-auto border border-gray-200 rounded-xl px-3 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                aria-label="Filtrar por estado"
              >
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendientes</option>
                <option value="en_revision">En revisión</option>
                <option value="resuelto">Resueltos</option>
                <option value="descartado">Descartados</option>
              </select>
            </div>

            {reportError && (
              <div className="bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl p-3">
                {reportError}
              </div>
            )}

            {loadingReports ? (
              <p className="text-center text-sm text-gray-400 py-8">
                Cargando reportes...
              </p>
            ) : reports.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
                No hay reportes con los filtros seleccionados.
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((r) => {
                  const tipoInfo = TIPO_BADGE[r.tipo_objetivo] ?? {
                    label: r.tipo_objetivo,
                    cls: "bg-gray-100 text-gray-700",
                  };
                  const estadoInfo = ESTADO_BADGE[r.estado] ?? {
                    label: r.estado,
                    cls: "bg-gray-100 text-gray-700",
                  };
                  const busy = busyReportId === r.id;

                  return (
                    <article
                      key={r.id}
                      className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${tipoInfo.cls}`}>
                            {tipoInfo.label}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${estadoInfo.cls}`}>
                            {estadoInfo.label}
                          </span>
                          <span className="text-xs text-gray-400">
                            {timeAgo(r.creado_en)}
                          </span>
                        </div>
                        {r.reportante && (
                          <div className="text-xs text-gray-500">
                            Reportado por{" "}
                            <Link
                              href={`/profile/${r.reportante.id}`}
                              className="font-semibold text-gray-800 hover:underline"
                            >
                              {fullName(r.reportante)}
                            </Link>
                          </div>
                        )}
                      </div>

                      <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3 space-y-1">
                        <p className="text-xs font-bold text-gray-900">
                          Motivo: {r.motivo}
                        </p>
                        {r.descripcion && (
                          <p className="text-xs text-gray-700 whitespace-pre-line">
                            {r.descripcion}
                          </p>
                        )}
                      </div>

                      {/* Contenido reportado */}
                      {r.tipo_objetivo === "publicacion" && r.publicacion && (
                        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {r.publicacion.autor && (
                                <>
                                  <Avatar
                                    url={r.publicacion.autor.avatar_url}
                                    nombre={r.publicacion.autor.nombre}
                                    apellidos={r.publicacion.autor.apellidos}
                                    size="w-7 h-7 text-[10px]"
                                  />
                                  <Link
                                    href={`/profile/${r.publicacion.autor.id}`}
                                    className="text-xs font-bold text-gray-900 hover:underline"
                                  >
                                    {fullName(r.publicacion.autor)}
                                  </Link>
                                </>
                              )}
                              {r.publicacion.eliminada_en && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                                  Publicación eliminada
                                </span>
                              )}
                            </div>
                            <Link
                              href={`/post/${r.publicacion.id}`}
                              className="text-xs font-semibold text-[#065F46] hover:underline"
                            >
                              Ver post →
                            </Link>
                          </div>
                          {r.publicacion.contenido && (
                            <p className="text-xs text-gray-800 whitespace-pre-line">
                              {r.publicacion.contenido}
                            </p>
                          )}
                          {r.publicacion.multimedia.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {r.publicacion.multimedia.map((m) =>
                                m.tipo === "video" ? (
                                  <video
                                    key={m.id}
                                    src={m.url}
                                    controls
                                    className="h-28 rounded-lg bg-black"
                                  />
                                ) : (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    key={m.id}
                                    src={m.url}
                                    alt=""
                                    className="h-28 rounded-lg object-cover border border-gray-200"
                                  />
                                ),
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {r.tipo_objetivo === "comentario" && r.comentario && (
                        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-gray-900">
                              {r.comentario.autor ? fullName(r.comentario.autor) : "Usuario"}
                            </span>
                            <div className="flex items-center gap-2">
                              {r.comentario.eliminado_en && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                                  Eliminado
                                </span>
                              )}
                              <Link
                                href={`/post/${r.comentario.publicacion_id}`}
                                className="text-xs font-semibold text-[#065F46] hover:underline"
                              >
                                Ver publicación →
                              </Link>
                            </div>
                          </div>
                          <p className="text-xs text-gray-800">{r.comentario.contenido}</p>
                        </div>
                      )}

                      {r.tipo_objetivo === "cuenta" && r.usuario_reportado && (
                        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              url={r.usuario_reportado.avatar_url}
                              nombre={r.usuario_reportado.nombre}
                              apellidos={r.usuario_reportado.apellidos}
                            />
                            <div>
                              <Link
                                href={`/profile/${r.usuario_reportado.id}`}
                                className="text-sm font-bold text-gray-900 hover:underline"
                              >
                                {fullName(r.usuario_reportado)}
                              </Link>
                              <p className="text-xs text-gray-500">
                                {r.usuario_reportado.correo_institucional} • Estado:{" "}
                                <span className="font-semibold">
                                  {r.usuario_reportado.estado}
                                </span>
                              </p>
                            </div>
                          </div>
                          {r.usuario_reportado.estado === "activo" ? (
                            <button
                              type="button"
                              disabled={busyUserId === r.usuario_reportado.id}
                              onClick={() => suspendUser(r.usuario_reportado!.id, r.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                            >
                              Suspender cuenta
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busyUserId === r.usuario_reportado.id}
                              onClick={() => reactivateUser(r.usuario_reportado!.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Reactivar cuenta
                            </button>
                          )}
                        </div>
                      )}

                      {r.tipo_objetivo === "conversacion" && r.chat_reportado && (
                        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-gray-900">
                                Chat {r.chat_reportado.tipo === "grupal" ? `grupal: ${r.chat_reportado.nombre ?? "Sin nombre"}` : "privado"}
                              </p>
                              <p className="text-[11px] text-gray-500">
                                Participantes:{" "}
                                {r.chat_reportado.miembros
                                  .map((m) => `${fullName(m)} (${m.estado})`)
                                  .join(", ")}
                              </p>
                            </div>
                            {r.usuario_reportado && r.usuario_reportado.estado === "activo" && (
                              <button
                                type="button"
                                disabled={busyUserId === r.usuario_reportado.id}
                                onClick={() => suspendUser(r.usuario_reportado!.id, r.id)}
                                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                              >
                                Suspender a {r.usuario_reportado.nombre}
                              </button>
                            )}
                          </div>

                          <div className="bg-white border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
                            <p className="text-[11px] font-semibold text-gray-400 uppercase">
                              Últimos mensajes de la conversación
                            </p>
                            {r.chat_reportado.mensajes_recientes.length === 0 ? (
                              <p className="text-xs text-gray-400">Sin mensajes registrados.</p>
                            ) : (
                              r.chat_reportado.mensajes_recientes.map((m) => (
                                <div key={m.id} className="text-xs border-b border-gray-50 pb-1.5 last:border-b-0">
                                  <span className="font-bold text-gray-800">
                                    {fullName(m.remitente)}:
                                  </span>{" "}
                                  <span className="text-gray-700">
                                    {m.contenido || "[Archivo multimedia]"}
                                  </span>
                                  <span className="text-[10px] text-gray-400 ml-2">
                                    {timeAgo(m.enviado_en)}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Acciones del reporte */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                        <div className="flex flex-wrap gap-2">
                          {r.publicacion && !r.publicacion.eliminada_en && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => deletePostFromReport(r)}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                            >
                              Eliminar publicación
                            </button>
                          )}
                          {r.comentario && !r.comentario.eliminado_en && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => deleteCommentFromReport(r)}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                            >
                              Eliminar comentario
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2 ml-auto">
                          {r.estado !== "en_revision" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateReportStatus(r.id, "en_revision")}
                              className="px-3 py-1.5 rounded-lg border border-sky-200 text-sky-700 text-xs font-semibold hover:bg-sky-50 disabled:opacity-50"
                            >
                              En revisión
                            </button>
                          )}
                          {r.estado !== "resuelto" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateReportStatus(r.id, "resuelto")}
                              className="px-3 py-1.5 rounded-lg bg-[#065F46] text-white text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50"
                            >
                              Marcar resuelto
                            </button>
                          )}
                          {r.estado !== "descartado" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateReportStatus(r.id, "descartado")}
                              className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 text-xs font-semibold hover:bg-gray-100 disabled:opacity-50"
                            >
                              Descartar
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PUBLICACIONES (MODO BORRADO DIRECTO) */}
        {tab === "publicaciones" && (
          <section className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadPosts(postQuery);
              }}
              className="bg-white rounded-2xl border border-gray-200 p-4 flex gap-2"
            >
              <input
                type="search"
                value={postQuery}
                onChange={(e) => setPostQuery(e.target.value)}
                placeholder="Buscar publicaciones por texto..."
                className="flex-1 bg-gray-100 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#065F46]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#065F46] text-white text-xs font-semibold rounded-xl hover:bg-emerald-900"
              >
                Buscar
              </button>
            </form>

            {postError && (
              <div className="bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl p-3">
                {postError}
              </div>
            )}

            {loadingPosts ? (
              <p className="text-center text-sm text-gray-400 py-8">
                Cargando publicaciones...
              </p>
            ) : posts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
                No se encontraron publicaciones activas.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {posts.map((p) => (
                  <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          url={p.autor.avatar_url}
                          nombre={p.autor.nombre}
                          apellidos={p.autor.apellidos}
                          size="w-8 h-8 text-xs"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/profile/${p.autor.id}`}
                            className="text-sm font-bold text-gray-900 hover:underline"
                          >
                            {fullName(p.autor)}
                          </Link>
                          <p className="text-[11px] text-gray-400">
                            {p.autor.correo_institucional} • {timeAgo(p.creado_en)}
                          </p>
                        </div>
                      </div>
                      {p.contenido && (
                        <p className="text-xs text-gray-800 whitespace-pre-line break-words">
                          {p.contenido}
                        </p>
                      )}
                      {p.multimedia.length > 0 && (
                        <p className="text-[11px] text-gray-500">
                          📎 {p.multimedia.length} archivo(s) adjunto(s)
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/post/${p.id}`}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        Ver
                      </Link>
                      <button
                        type="button"
                        disabled={deletingPostId === p.id}
                        onClick={() => deletePostDirect(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingPostId === p.id ? "Eliminando..." : "Eliminar post"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: CUENTAS */}
        {tab === "cuentas" && (
          <section className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap gap-2">
              <input
                type="search"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Buscar por nombre, correo o matrícula..."
                className="flex-1 min-w-[200px] bg-gray-100 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#065F46]"
              />
              <select
                value={userEstadoFilter}
                onChange={(e) => setUserEstadoFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                aria-label="Estado de cuenta"
              >
                <option value="">Todos los estados</option>
                <option value="activo">Activos</option>
                <option value="suspendido">Suspendidos</option>
              </select>
            </div>

            {userError && (
              <div className="bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl p-3">
                {userError}
              </div>
            )}

            {loadingUsers ? (
              <p className="text-center text-sm text-gray-400 py-8">
                Cargando cuentas...
              </p>
            ) : users.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
                No se encontraron cuentas.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {users.map((u) => (
                  <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        url={u.avatar_url}
                        nombre={u.nombre}
                        apellidos={u.apellidos}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/profile/${u.id}`}
                            className="text-sm font-bold text-gray-900 hover:underline"
                          >
                            {fullName(u)}
                          </Link>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 uppercase">
                            {u.rol}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.estado === "activo"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {u.estado}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate">
                          {u.correo_institucional}
                          {u.carrera ? ` • ${u.carrera}` : ""}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {u.publicaciones} posts • {u.reportes_recibidos} reportes recibidos • {u.sanciones_activas} sanciones activas
                        </p>
                      </div>
                    </div>

                    {u.rol !== "administrador" && (
                      <div className="flex gap-2 shrink-0">
                        {u.estado === "activo" ? (
                          <button
                            type="button"
                            disabled={busyUserId === u.id}
                            onClick={() => suspendUser(u.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                          >
                            Suspender
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyUserId === u.id}
                            onClick={() => reactivateUser(u.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Reactivar
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: AVISOS OFICIALES */}
        {tab === "avisos" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <form
                onSubmit={handleCreateAviso}
                className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-xs"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Publicar aviso oficial
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Los avisos llegan a los usuarios en su campana de notificaciones, en vivo y en la sección Avisos UTT.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Título *
                  </label>
                  <input
                    type="text"
                    value={avisoForm.titulo}
                    onChange={(e) =>
                      setAvisoForm({ ...avisoForm, titulo: e.target.value })
                    }
                    maxLength={150}
                    placeholder="Ej. Suspensión de clases / Convocatoria oficial"
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Contenido *
                  </label>
                  <textarea
                    value={avisoForm.contenido}
                    onChange={(e) =>
                      setAvisoForm({ ...avisoForm, contenido: e.target.value })
                    }
                    rows={4}
                    placeholder="Escribe el comunicado oficial completo..."
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#065F46] resize-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Categoría
                    </label>
                    <select
                      value={avisoForm.categoria}
                      onChange={(e) =>
                        setAvisoForm({
                          ...avisoForm,
                          categoria: e.target.value as "academico" | "administrativo" | "evento",
                        })
                      }
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                    >
                      <option value="administrativo">Administrativo</option>
                      <option value="academico">Académico</option>
                      <option value="evento">Evento</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Alcance
                    </label>
                    <select
                      value={avisoForm.alcance}
                      onChange={(e) =>
                        setAvisoForm({
                          ...avisoForm,
                          alcance: e.target.value as "general" | "carrera" | "grado",
                        })
                      }
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                    >
                      <option value="general">General (Toda la UTT)</option>
                      <option value="carrera">Por carrera</option>
                      <option value="grado">Por carrera y cuatrimestre</option>
                    </select>
                  </div>
                </div>

                {avisoForm.alcance !== "general" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Carrera *
                      </label>
                      <select
                        value={avisoForm.carrera_id}
                        onChange={(e) =>
                          setAvisoForm({ ...avisoForm, carrera_id: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                        required
                      >
                        <option value="">Selecciona carrera</option>
                        {carreras.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    {avisoForm.alcance === "grado" && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Cuatrimestre *
                        </label>
                        <select
                          value={avisoForm.cuatrimestre}
                          onChange={(e) =>
                            setAvisoForm({
                              ...avisoForm,
                              cuatrimestre: e.target.value,
                            })
                          }
                          className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                            <option key={n} value={n}>
                              {n}° Cuatrimestre
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={avisoForm.urgente}
                    onChange={(e) =>
                      setAvisoForm({ ...avisoForm, urgente: e.target.checked })
                    }
                    className="accent-red-600 w-4 h-4"
                  />
                  <span>Marcar como aviso urgente</span>
                </label>

                {avisoError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg p-2.5">
                    {avisoError}
                  </p>
                )}
                {avisoSuccess && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg p-2.5">
                    {avisoSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sendingAviso}
                  className="w-full py-2.5 bg-[#065F46] text-white text-xs font-bold rounded-xl hover:bg-emerald-900 transition disabled:opacity-50"
                >
                  {sendingAviso ? "Publicando aviso..." : "Publicar aviso oficial"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-sm font-bold text-gray-800">
                Avisos publicados ({avisos.length})
              </h2>

              {loadingAvisos ? (
                <p className="text-sm text-gray-400">Cargando avisos...</p>
              ) : avisos.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
                  No hay avisos publicados aún.
                </div>
              ) : (
                avisos.map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      a.urgente
                        ? "bg-red-50/70 border-red-200"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            a.urgente ? "text-red-700" : "text-[#065F46]"
                          }`}
                        >
                          {a.urgente ? "Urgente • " : ""}
                          {a.categoria} • {a.alcance ?? "general"}
                          {a.carrera ? ` (${a.carrera.nombre})` : ""}
                          {a.cuatrimestre ? ` ${a.cuatrimestre}°` : ""}
                        </span>
                        <h3 className="font-bold text-gray-900 text-sm mt-0.5">
                          {a.titulo}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteAviso(a.id)}
                        className="text-xs text-red-600 hover:underline shrink-0"
                      >
                        Eliminar
                      </button>
                    </div>
                    <p className="text-xs text-gray-700 whitespace-pre-line">
                      {a.contenido}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {fullName(a.autor)} • {timeAgo(a.publicado_en)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
