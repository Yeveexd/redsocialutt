"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "./Avatar";
import ReportModal from "./ReportModal";
import {
  apiFetch,
  errorMessage,
  fullName,
  profileHref,
  timeAgo,
  username,
  type Comment,
  type Media,
  type Paginated,
  type Post,
  type ReportTargetType,
} from "@/lib/api";

const COMMENTS_PAGE = 10;

function MediaGrid({ media }: { media: Media[] }) {
  if (media.length === 0) return null;
  return (
    <div className={`grid gap-1 ${media.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
      {media.map((m) =>
        m.tipo === "video" ? (
          <video
            key={m.id}
            src={m.url}
            controls
            className="w-full max-h-[28rem] bg-black object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={m.id}
            src={m.url}
            alt=""
            loading="lazy"
            className="w-full max-h-[28rem] object-cover bg-gray-100"
          />
        ),
      )}
    </div>
  );
}

function Icon({ d, filled = false }: { d: string; filled?: boolean }) {
  return (
    <svg
      className={`w-4 h-4 ${filled ? "fill-current" : ""}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
    </svg>
  );
}

const THUMB_UP =
  "M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5";
const COMMENT =
  "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z";
const SHARE =
  "M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z";

export default function PostCard({
  post,
  currentUserId,
  isAdmin = false,
  onChange,
  onDeleted,
  onShared,
  defaultShowComments = false,
}: {
  post: Post;
  currentUserId: string;
  isAdmin?: boolean;
  onChange?: (post: Post) => void;
  onDeleted?: (postId: string) => void;
  onShared?: (newPost: Post) => void;
  defaultShowComments?: boolean;
}) {
  const [reacting, setReacting] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [reportTarget, setReportTarget] = useState<{
    tipo: ReportTargetType;
    id: string;
    subtitulo?: string;
  } | null>(null);

  const [showComments, setShowComments] = useState(defaultShowComments);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsPage, setCommentsPage] = useState(0);
  const [commentsTotalPages, setCommentsTotalPages] = useState(0);
  const [loadingComments, setLoadingComments] = useState(defaultShowComments);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [commentError, setCommentError] = useState("");

  const shared = post.publicacion_origen;
  const isShare = !!post.publicacion_origen_id;
  const isMine = post.autor.id === currentUserId;

  const liked = post.mi_reaccion === "me_gusta";

  const toggleLike = async () => {
    if (reacting) return;
    setReacting(true);
    setActionError("");

    // Actualización optimista
    const prev = post;
    const next: Post = {
      ...post,
      mi_reaccion: liked ? null : "me_gusta",
      me_gusta: Math.max(0, post.me_gusta + (liked ? -1 : 1)),
    };
    onChange?.(next);

    try {
      const res = await apiFetch<{ mi_reaccion: Post["mi_reaccion"]; me_gusta: number }>(
        `/reactions/${post.id}`,
        { method: liked ? "DELETE" : "PUT", json: liked ? undefined : { tipo: "me_gusta" } },
      );
      onChange?.({ ...next, mi_reaccion: res.mi_reaccion, me_gusta: res.me_gusta });
    } catch (err) {
      onChange?.(prev);
      setActionError(errorMessage(err));
    } finally {
      setReacting(false);
    }
  };

  const loadComments = async (page: number) => {
    setLoadingComments(true);
    setCommentError("");
    try {
      const res = await apiFetch<Paginated<Comment>>(
        `/comments/post/${post.id}?pagina=${page}&limite=${COMMENTS_PAGE}`,
      );
      setComments((prev) => (page === 1 ? res.data : [...prev, ...res.data]));
      setCommentsPage(res.meta.pagina);
      setCommentsTotalPages(res.meta.total_paginas);
    } catch (err) {
      setCommentError(errorMessage(err));
    } finally {
      setLoadingComments(false);
    }
  };

  const toggleComments = () => {
    const open = !showComments;
    setShowComments(open);
    if (open && commentsPage === 0) loadComments(1);
  };

  // Comentarios abiertos de entrada (p. ej. en la vista de una publicación)
  useEffect(() => {
    if (!defaultShowComments) return;
    let active = true;
    apiFetch<Paginated<Comment>>(
      `/comments/post/${post.id}?pagina=1&limite=${COMMENTS_PAGE}`,
    )
      .then((res) => {
        if (!active) return;
        setComments(res.data);
        setCommentsPage(res.meta.pagina);
        setCommentsTotalPages(res.meta.total_paginas);
      })
      .catch((err) => active && setCommentError(errorMessage(err)))
      .finally(() => active && setLoadingComments(false));
    return () => {
      active = false;
    };
  }, [defaultShowComments, post.id]);

  const sendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text || sendingComment) return;
    setSendingComment(true);
    setCommentError("");
    try {
      const created = await apiFetch<Comment>("/comments", {
        method: "POST",
        json: { publicacion_id: post.id, contenido: text },
      });
      setComments((prev) => [...prev, created]);
      setCommentText("");
      onChange?.({ ...post, comentarios: post.comentarios + 1 });
    } catch (err) {
      setCommentError(errorMessage(err));
    } finally {
      setSendingComment(false);
    }
  };

  const deleteComment = async (id: string) => {
    if (!confirm("¿Eliminar este comentario?")) return;
    try {
      await apiFetch(`/comments/${id}`, { method: "DELETE" });
      setComments((prev) => prev.filter((c) => c.id !== id));
      onChange?.({ ...post, comentarios: Math.max(0, post.comentarios - 1) });
    } catch (err) {
      setCommentError(errorMessage(err));
    }
  };

  const share = async () => {
    setSharing(true);
    setActionError("");
    try {
      const form = new FormData();
      form.append("publicacion_origen_id", shared?.id ?? post.id);
      const created = await apiFetch<Post>("/posts", { method: "POST", body: form });
      onShared?.(created);
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setSharing(false);
    }
  };

  const remove = async () => {
    if (!confirm("¿Eliminar esta publicación?")) return;
    setDeleting(true);
    try {
      await apiFetch(`/posts/${post.id}`, { method: "DELETE" });
      onDeleted?.(post.id);
    } catch (err) {
      setActionError(errorMessage(err));
      setDeleting(false);
    }
  };

  const actionBtn = (active: boolean) =>
    `flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition disabled:opacity-50 ${
      active ? "text-[#065F46] bg-[#ECFDF5]" : "text-gray-600 hover:bg-gray-50"
    }`;

  return (
    <article className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden transition hover:shadow-md">
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={profileHref(post.autor.id, currentUserId)}>
            <Avatar
              url={post.autor.avatar_url}
              nombre={post.autor.nombre}
              apellidos={post.autor.apellidos}
            />
          </Link>
          <div className="min-w-0">
            <Link
              href={profileHref(post.autor.id, currentUserId)}
              className="block font-bold text-gray-900 text-sm truncate hover:underline"
            >
              {fullName(post.autor)}
            </Link>
            <p className="text-gray-400 text-xs truncate">
              @{username(post.autor.correo_institucional)} •{" "}
              <Link href={`/post/${post.id}`} className="hover:underline">
                {timeAgo(post.creado_en)}
              </Link>
              {isShare && " • compartió una publicación"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isMine && (
            <button
              type="button"
              onClick={() =>
                setReportTarget({
                  tipo: "publicacion",
                  id: post.id,
                  subtitulo: `Publicación de ${fullName(post.autor)}`,
                })
              }
              className="text-xs text-gray-400 hover:text-amber-700 px-2 py-1 rounded-lg hover:bg-amber-50 transition"
              title="Reportar publicación"
            >
              Reportar
            </button>
          )}
          {(isMine || isAdmin) && (
            <button
              onClick={remove}
              disabled={deleting}
              className="text-xs text-gray-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
            >
              {deleting ? "Eliminando..." : isMine ? "Eliminar" : "Eliminar (Admin)"}
            </button>
          )}
        </div>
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
        <div className="mx-4 mb-3 mt-1 border border-gray-200 rounded-xl overflow-hidden">
          {shared ? (
            <>
              <Link
                href={profileHref(shared.autor.id, currentUserId)}
                className="p-3 flex items-center gap-2"
              >
                <Avatar
                  url={shared.autor.avatar_url}
                  nombre={shared.autor.nombre}
                  apellidos={shared.autor.apellidos}
                  size="w-7 h-7 text-[10px]"
                />
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 text-xs truncate hover:underline">
                    {fullName(shared.autor)}
                  </p>
                  <p className="text-gray-400 text-[10px]">{timeAgo(shared.creado_en)}</p>
                </div>
              </Link>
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
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-5 h-5 rounded-full bg-[#065F46] text-white flex items-center justify-center text-[10px]">
              🐾
            </span>
            {post.me_gusta} aullidos
          </span>
        </div>
        <button onClick={toggleComments} className="hover:underline">
          {post.comentarios} comentarios
        </button>
      </div>

      <div className="px-2 py-1 border-t border-gray-100 grid grid-cols-3 gap-1">
        <button
          onClick={toggleLike}
          disabled={reacting}
          className={actionBtn(liked)}
          aria-pressed={liked}
        >
          <Icon d={THUMB_UP} filled={liked} />
          <span className="hidden sm:inline">{liked ? "¡Aullido dado!" : "Aullar"}</span>
        </button>
        <button onClick={toggleComments} className={actionBtn(showComments)}>
          <Icon d={COMMENT} />
          <span className="hidden sm:inline">Comentar</span>
        </button>
        <button
          onClick={share}
          disabled={sharing || (isShare && !shared)}
          className={actionBtn(false)}
        >
          <Icon d={SHARE} />
          <span className="hidden sm:inline">{sharing ? "..." : "Compartir"}</span>
        </button>
      </div>

      {actionError && (
        <p className="px-4 pb-2 text-xs text-red-500">{actionError}</p>
      )}

      {showComments && (
        <div className="p-4 bg-gray-50/60 border-t border-gray-100 space-y-3">
          {commentsPage > 0 && commentsPage < commentsTotalPages && (
            <button
              onClick={() => loadComments(commentsPage + 1)}
              disabled={loadingComments}
              className="text-xs font-semibold text-[#065F46] hover:underline"
            >
              Ver más comentarios
            </button>
          )}

          {comments.map((c) => {
            const canDelete = c.autor.id === currentUserId || isMine || isAdmin;
            const isMyComment = c.autor.id === currentUserId;
            return (
              <div key={c.id} className="flex items-start gap-2.5 text-xs group">
                <Link href={profileHref(c.autor.id, currentUserId)}>
                  <Avatar
                    url={c.autor.avatar_url}
                    nombre={c.autor.nombre}
                    apellidos={c.autor.apellidos}
                    size="w-7 h-7 text-[10px]"
                  />
                </Link>
                <div className="bg-white border border-gray-200/80 rounded-2xl px-3 py-2 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={profileHref(c.autor.id, currentUserId)}
                      className="font-bold text-gray-800 hover:underline truncate"
                    >
                      {fullName(c.autor)}
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-gray-400">{timeAgo(c.creado_en)}</span>
                      {!isMyComment && (
                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({
                              tipo: "comentario",
                              id: c.id,
                              subtitulo: `Comentario de ${fullName(c.autor)}`,
                            })
                          }
                          className="text-[10px] text-gray-400 hover:text-amber-700 opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                        >
                          Reportar
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => deleteComment(c.id)}
                          className="text-[10px] text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-700 mt-1 whitespace-pre-line break-words">{c.contenido}</p>
                </div>
              </div>
            );
          })}

          {loadingComments && <p className="text-xs text-gray-400">Cargando comentarios...</p>}
          {!loadingComments && comments.length === 0 && !commentError && (
            <p className="text-xs text-gray-400">Sé el primero en comentar.</p>
          )}
          {commentError && <p className="text-xs text-red-500">{commentError}</p>}

          <form onSubmit={sendComment} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={500}
              placeholder="Escribe un comentario..."
              className="w-full bg-white border border-gray-200 rounded-full px-3 py-1.5 text-xs outline-none focus:border-[#065F46] focus:ring-1 focus:ring-[#065F46]"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || sendingComment}
              className="px-3 py-1.5 bg-[#065F46] text-white text-xs font-semibold rounded-full hover:bg-emerald-800 transition disabled:opacity-50"
            >
              {sendingComment ? "..." : "Enviar"}
            </button>
          </form>
        </div>
      )}
      {reportTarget && (
        <ReportModal
          tipo={reportTarget.tipo}
          objetivoId={reportTarget.id}
          subtitulo={reportTarget.subtitulo}
          onClose={() => setReportTarget(null)}
        />
      )}
    </article>
  );
}
