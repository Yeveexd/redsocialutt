"use client";

import { useState } from "react";
import Link from "next/link";

interface Post {
  id: string;
  author: {
    name: string;
    role: string;
    avatar: string;
    initials: string;
    career: string;
  };
  timeAgo: string;
  content: string;
  tag?: string;
  likes: number;
  commentsCount: number;
  sharesCount: number;
  liked: boolean;
  image?: string;
  comments: {
    id: string;
    author: string;
    content: string;
    timeAgo: string;
  }[];
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"home" | "groups" | "announcements">("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  const [posts, setPosts] = useState<Post[]>([
    {
      id: "1",
      author: {
        name: "Carlos Mendoza",
        role: "Estudiante UTT",
        avatar: "",
        initials: "CM",
        career: "Ing. en Desarrollo y Gestión de Software",
      },
      timeAgo: "Hace 25 minutos",
      content:
        "¡Mucho éxito a todos los Coyotes en este nuevo ciclo! 🚀 Estaremos organizando círculos de estudio de estructuras de datos y algoritmos en el edificio de TI los jueves a las 3:00 PM. ¡Cualquiera es bienvenido a unirse!",
      tag: "Comunidad TI",
      likes: 18,
      commentsCount: 4,
      sharesCount: 2,
      liked: false,
      comments: [
        {
          id: "c1",
          author: "Mariana Ríos",
          content: "¿Se pueden unir alumnos de primer cuatrimestre?",
          timeAgo: "Hace 10 min",
        },
        {
          id: "c2",
          author: "Carlos Mendoza",
          content: "¡Por supuesto Mariana! La idea es apoyarnos entre todos.",
          timeAgo: "Hace 5 min",
        },
      ],
    },
    {
      id: "2",
      author: {
        name: "Dirección de Vinculación UTT",
        role: "Cuenta Oficial UTT",
        avatar: "",
        initials: "UTT",
        career: "Coordinación Universitaria",
      },
      timeAgo: "Hace 2 horas",
      content:
        "📢 Convocatoria de Becas y Estadías Profesionales: Ya se encuentra abierta la plataforma para registro de prácticas del periodo cuatrimestral. Acudan al departamento de vinculación o revisen su correo institucional para más detalles.",
      tag: "Aviso Institucional",
      likes: 42,
      commentsCount: 9,
      sharesCount: 15,
      liked: true,
      comments: [
        {
          id: "c3",
          author: "David Soto",
          content: "Excelente información, gracias por el aviso.",
          timeAgo: "Hace 1 hora",
        },
      ],
    },
  ]);

  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            liked: !post.liked,
            likes: post.liked ? post.likes - 1 : post.likes + 1,
          };
        }
        return post;
      })
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      author: {
        name: "Mi Perfil Coyote",
        role: "Estudiante UTT",
        avatar: "",
        initials: "YO",
        career: "Estudiante UTT",
      },
      timeAgo: "Justo ahora",
      content: newPostContent.trim(),
      likes: 0,
      commentsCount: 0,
      sharesCount: 0,
      liked: false,
      comments: [],
    };

    setPosts([newPost, ...posts]);
    setNewPostContent("");
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            commentsCount: post.commentsCount + 1,
            comments: [
              ...post.comments,
              {
                id: Date.now().toString(),
                author: "Tú",
                content: text,
                timeAgo: "Justo ahora",
              },
            ],
          };
        }
        return post;
      })
    );

    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-800 flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xs md:max-w-sm">
            <Link href="/home" className="flex items-center gap-2 shrink-0 group">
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
              <div className="hidden sm:block">
                <span className="text-xl font-bold tracking-tight text-[#065F46] block leading-none">
                  Coyotegram
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-emerald-800 uppercase">
                  Red Social UTT
                </span>
              </div>
            </Link>

            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar alumnos, materias, grupos..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-100 border border-transparent rounded-full focus:bg-white focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 transition outline-none"
              />
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2 h-full">
            <button
              onClick={() => setActiveTab("home")}
              className={`h-full px-6 flex items-center gap-2 border-b-2 font-medium text-sm transition ${
                activeTab === "home"
                  ? "border-[#065F46] text-[#065F46] bg-[#ECFDF5]/50"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>Inicio</span>
            </button>

            <button
              onClick={() => setActiveTab("groups")}
              className={`h-full px-6 flex items-center gap-2 border-b-2 font-medium text-sm transition ${
                activeTab === "groups"
                  ? "border-[#065F46] text-[#065F46] bg-[#ECFDF5]/50"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Comunidad</span>
            </button>

            <button
              onClick={() => setActiveTab("announcements")}
              className={`h-full px-6 flex items-center gap-2 border-b-2 font-medium text-sm transition ${
                activeTab === "announcements"
                  ? "border-[#065F46] text-[#065F46] bg-[#ECFDF5]/50"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
              <span>Avisos UTT</span>
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setUnreadNotifications(0);
                }}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-[#ECFDF5] text-gray-700 hover:text-[#065F46] flex items-center justify-center transition relative"
                aria-label="Notificaciones"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 py-3 z-50">
                  <div className="px-4 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-bold text-gray-800 text-sm">Notificaciones</h3>
                    <span className="text-xs text-emerald-800 font-semibold cursor-pointer hover:underline">
                      Marcar leídas
                    </span>
                  </div>
                  <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
                    <div className="p-3 hover:bg-gray-50 flex gap-3 text-xs transition cursor-pointer">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shrink-0">
                        UTT
                      </div>
                      <div>
                        <p className="text-gray-800 font-medium">Nuevo comunicado de rectoría disponible.</p>
                        <p className="text-gray-400 mt-0.5">Hace 15 min</p>
                      </div>
                    </div>
                    <div className="p-3 hover:bg-gray-50 flex gap-3 text-xs transition cursor-pointer">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-800 flex items-center justify-center font-bold shrink-0">
                        CM
                      </div>
                      <div>
                        <p className="text-gray-800 font-medium"><span className="font-bold">Carlos Mendoza</span> comentó en una publicación.</p>
                        <p className="text-gray-400 mt-0.5">Hace 1 hora</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-[#ECFDF5] text-gray-700 hover:text-[#065F46] flex items-center justify-center transition"
              aria-label="Mensajes"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </button>

            <Link
              href="/login"
              className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-gray-100 transition"
              title="Ir a Login o Perfil"
            >
              <div className="w-9 h-9 rounded-full bg-[#065F46] text-white flex items-center justify-center font-bold text-xs ring-2 ring-emerald-700/20">
                UTT
              </div>
              <span className="hidden lg:inline text-xs font-semibold text-gray-700">
                Mi Cuenta
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-[#065F46] to-emerald-600 p-0.5 mb-3 shadow-xs">
                <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-[#065F46] font-bold text-xl">
                  CY
                </div>
              </div>
              <h2 className="font-bold text-gray-900 text-base leading-tight">Estudiante Coyote</h2>
              <span className="text-xs text-gray-500 mt-0.5">matricula@utt.edu.mx</span>
              <span className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#ECFDF5] text-[#065F46]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                Alumno Activo UTT
              </span>
            </div>

            <div className="border-t border-gray-100 mt-5 pt-4 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between py-1">
                <span className="text-gray-400">Carrera:</span>
                <span className="font-semibold text-gray-800 text-right">Tecnologías de la Información</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-400">Campus:</span>
                <span className="font-semibold text-gray-800">UTT Torreón</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 shadow-xs border border-gray-200 divide-y divide-gray-50">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#065F46] bg-[#ECFDF5] transition">
              <span className="p-1.5 rounded-lg bg-emerald-100 text-[#065F46]">🏠</span>
              <span>Feed de la Universidad</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
              <span className="p-1.5 rounded-lg bg-gray-100">📚</span>
              <span>Mis Asignaturas</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
              <span className="p-1.5 rounded-lg bg-gray-100">🎓</span>
              <span>Servicio y Estadías</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
              <span className="p-1.5 rounded-lg bg-gray-100">📅</span>
              <span>Calendario Escolar UTT</span>
            </button>
          </div>
        </aside>

        <section className="col-span-1 lg:col-span-6 space-y-5">
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
            <form onSubmit={handleCreatePost}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#065F46] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  CY
                </div>
                <input
                  type="text"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="¿Qué estás pensando, Coyote? Comparte con tu comunidad..."
                  className="w-full bg-gray-100 hover:bg-gray-200/70 focus:bg-white border border-transparent focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 rounded-full py-2.5 px-4 text-sm outline-none transition"
                />
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 mt-3 pt-3">
                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                  >
                    <span className="text-emerald-700">📷</span>
                    <span className="hidden sm:inline">Foto/Archivo</span>
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                  >
                    <span className="text-amber-600">📌</span>
                    <span className="hidden sm:inline">Pregunta</span>
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
                  >
                    <span className="text-blue-600">🏷️</span>
                    <span className="hidden sm:inline">Carrera</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!newPostContent.trim()}
                  className="bg-[#065F46] hover:bg-emerald-900 text-white font-semibold text-xs px-5 py-2 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                >
                  Publicar
                </button>
              </div>
            </form>
          </div>

          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden transition hover:shadow-md"
            >
              <div className="p-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#065F46] font-bold flex items-center justify-center text-sm ring-1 ring-emerald-200">
                    {post.author.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-sm">{post.author.name}</h3>
                      {post.author.role.includes("Oficial") && (
                        <span className="bg-emerald-100 text-[#065F46] text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Oficial
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400 text-xs">
                      {post.author.career} • {post.timeAgo}
                    </p>
                  </div>
                </div>

                {post.tag && (
                  <span className="text-[11px] font-semibold text-[#065F46] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
                    {post.tag}
                  </span>
                )}
              </div>

              <div className="px-4 pb-3">
                <p className="text-gray-800 text-sm whitespace-pre-line leading-relaxed">
                  {post.content}
                </p>
              </div>

              <div className="px-4 py-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#065F46] text-white flex items-center justify-center text-[10px]">
                    🐾
                  </span>
                  <span>{post.likes} aullidos</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>{post.commentsCount} comentarios</span>
                  <span>{post.sharesCount} compartidos</span>
                </div>
              </div>

              <div className="px-2 py-1 border-t border-b border-gray-100 grid grid-cols-3 gap-1">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition ${
                    post.liked
                      ? "text-[#065F46] bg-[#ECFDF5]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <svg
                    className={`w-4 h-4 ${post.liked ? "fill-current text-[#065F46]" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                    />
                  </svg>
                  <span>{post.liked ? "¡Aullido dado!" : "Aullar (Me gusta)"}</span>
                </button>

                <button className="flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 transition">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                    />
                  </svg>
                  <span>Comentar</span>
                </button>

                <button className="flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 transition">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                    />
                  </svg>
                  <span>Compartir</span>
                </button>
              </div>

              <div className="p-4 bg-gray-50/60 space-y-3">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                    <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center shrink-0">
                      {comment.author.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="bg-white border border-gray-200/80 rounded-2xl px-3 py-2 flex-1 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-800">{comment.author}</span>
                        <span className="text-[10px] text-gray-400">{comment.timeAgo}</span>
                      </div>
                      <p className="text-gray-700 mt-1">{comment.content}</p>
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <div className="w-7 h-7 rounded-full bg-[#065F46] text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    CY
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ""}
                      onChange={(e) =>
                        setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleAddComment(post.id);
                        }
                      }}
                      placeholder="Escribe una respuesta institucional..."
                      className="w-full bg-white border border-gray-200 rounded-full px-3 py-1.5 text-xs outline-none focus:border-[#065F46] focus:ring-1 focus:ring-[#065F46]"
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      className="px-3 py-1 bg-[#065F46] text-white text-xs font-semibold rounded-full hover:bg-emerald-800 transition"
                    >
                      Enviar
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                Eventos y Avisos UTT
              </h3>
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#ECFDF5] rounded-xl border border-emerald-100">
                <span className="text-[10px] font-bold text-[#065F46] uppercase tracking-wider block">
                  Conferencia
                </span>
                <p className="font-semibold text-gray-900 mt-0.5">
                  Semana de Innovación Tecnológica 2026
                </p>
                <p className="text-gray-500 text-[11px] mt-1">Auditorio Central • 10:00 AM</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">
                  Servicios Escolares
                </span>
                <p className="font-semibold text-gray-900 mt-0.5">
                  Entrega de credenciales para nuevo ingreso
                </p>
                <p className="text-gray-500 text-[11px] mt-1">Edificio A, Ventanilla 4</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200">
            <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-3">
              Coyotes Conectados
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                { name: "Sofía Hernández", career: "Ing. en Mecatrónica", online: true },
                { name: "Alejandro Pérez", career: "Lic. en Gestión de Negocios", online: true },
                { name: "Valeria Gómez", career: "Ing. en Software", online: false },
              ].map((peer, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-1.5 rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center text-[10px]">
                        {peer.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      {peer.online && (
                        <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white"></span>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 leading-tight">{peer.name}</p>
                      <p className="text-[10px] text-gray-400">{peer.career}</p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-[#065F46] p-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="px-2 text-[11px] text-gray-400 space-y-1">
            <p>© 2026 Coyotegram • Universidad Tecnológica de Torreón</p>
            <div className="flex gap-2">
              <Link href="/login" className="hover:underline text-emerald-800">Cerrar sesión / Login</Link>
              <span>•</span>
              <a href="#" className="hover:underline">Privacidad</a>
              <span>•</span>
              <a href="#" className="hover:underline">Términos</a>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
