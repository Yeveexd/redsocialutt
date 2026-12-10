"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const PALETA_COLORES = [
  "#1B4D3E",
  "#6E40C9",
  "#1F6FEB",
  "#2DA44E",
  "#FF6B6B",
  "#FFD93D",
  "#1A535C",
  "#FF9F1C",
  "#3D5A80",
  "#2B2D42",
  "#EF476F",
  "#06D6A0",
  "#118AB2",
  "#8338EC",
];

import { apiFetch, errorMessage, UnauthorizedError } from "@/lib/api";
import { useRequireAuth } from "@/components/useRequireAuth";

export default function SetupProfilePage() {
  const router = useRouter();
  useRequireAuth();

  const [form, setForm] = useState({
    matricula: "",
    carrera_id: "",
    cuatrimestre: "",
    biografia: "",
    perfil_privado: false,
    color_fondo_perfil: "#1B4D3E",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tienePerfil, setTienePerfil] = useState<boolean | null>(null);
  const [carreras, setCarreras] = useState<{ id: number; nombre: string }[]>(
    [],
  );

  useEffect(() => {
    let userId: string | undefined;
    try {
      userId = JSON.parse(localStorage.getItem("user") ?? "null")?.id;
    } catch {
      userId = undefined;
    }
    if (!userId) {
      router.replace("/login");
      return;
    }

    useEffect(() => {
      apiFetch<any>("/careers")
        .then((res) => {
          const lista = Array.isArray(res) ? res : res.data || [];
          setCarreras(lista);
        })
        .catch(() => setCarreras([]));
    }, []);

    let cancelado = false;
    apiFetch<{
      matricula?: string | null;
      carrera_id?: number | null;
      cuatrimestre?: number | null;
      biografia?: string | null;
      perfil_privado?: boolean | null;
      color_fondo_perfil?: string | null;
      avatar_url?: string | null;
    }>(`/profiles/${userId}`)
      .then((p) => {
        if (cancelado) return;
        setForm((prev) => ({
          matricula: p.matricula ?? "",
          carrera_id: p.carrera_id ? String(p.carrera_id) : "",
          cuatrimestre: p.cuatrimestre ? String(p.cuatrimestre) : "",
          biografia: p.biografia ?? "",
          perfil_privado: p.perfil_privado ?? false,
          color_fondo_perfil: p.color_fondo_perfil || prev.color_fondo_perfil,
        }));
        if (p.avatar_url) setAvatarPreview(p.avatar_url);
        setTienePerfil(true);
      })
      .catch((err) => {
        if (cancelado) return;
        if (err instanceof UnauthorizedError) {
          router.replace("/login");
          return;
        }
        setTienePerfil(false);
      });
    return () => {
      cancelado = true;
    };
  }, [router]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("La imagen no debe superar 5MB");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSkip = () => {
    if (tienePerfil) router.back();
    else router.push("/home");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        setError("No hay sesión activa. Inicia sesión primero.");
        setLoading(false);
        return;
      }
      const user = JSON.parse(userStr);

      let avatarUrl = "";
      if (avatarFile) {
        const formData = new FormData();
        formData.append("file", avatarFile);
        const uploadData = await apiFetch<{ key?: string; url?: string }>(
          "/storage/upload",
          { method: "POST", body: formData },
        );
        avatarUrl = uploadData.key || uploadData.url || "";
      }

      const body = {
        matricula:
          form.matricula.trim() ||
          user.correo_institucional?.split("@")[0] ||
          "sin-matricula",
        carrera_id: form.carrera_id ? Number(form.carrera_id) : undefined,
        cuatrimestre: form.cuatrimestre ? Number(form.cuatrimestre) : undefined,
        biografia: form.biografia.trim(),
        perfil_privado: form.perfil_privado,
        color_fondo_perfil: form.color_fondo_perfil,
        avatar_url: avatarUrl || undefined,
      };

      if (tienePerfil) {
        await apiFetch(`/profiles/${user.id}`, { method: "PUT", json: body });
      } else {
        try {
          await apiFetch("/profiles", { method: "POST", json: body });
        } catch (err) {
          if (!(err instanceof Error) || !err.message.includes("ya tiene"))
            throw err;
          await apiFetch(`/profiles/${user.id}`, { method: "PUT", json: body });
        }
      }

      router.push(tienePerfil ? `/profile/${user.id}` : "/home");
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        router.push("/login");
        return;
      }
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <button
                onClick={handleSkip}
                className="text-gray-700 hover:text-gray-900 transition"
                aria-label="Volver"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              <h1 className="text-xl font-bold text-gray-800">
                {tienePerfil
                  ? "Editar perfil"
                  : "Termina de configurar tu perfil"}
              </h1>
            </div>

            <button
              onClick={handleSkip}
              className="text-sm text-[#1B4D3E] font-semibold hover:underline"
            >
              {tienePerfil ? "Cancelar" : "Omitir por ahora →"}
            </button>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div className="bg-[#1B4D3E] h-1.5 rounded-full w-full"></div>
          </div>
        </div>
      </div>

      <div
        className="h-32 transition-colors duration-300"
        style={{ backgroundColor: form.color_fondo_perfil }}
      ></div>

      <div className="max-w-3xl mx-auto px-6 -mt-20 pb-16">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-8 md:p-10"
        >
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-1">
              Hazlo tuyo
            </h2>
            <p className="text-gray-500">
              {tienePerfil
                ? "Cambia solo lo que quieras; lo demás se queda igual. "
                : "Completa tu perfil ahora o hazlo más tarde. "}
              <span className="text-[#1B4D3E] font-semibold">
                Todo es opcional.
              </span>
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-10">
            <div className="flex flex-col items-center md:w-64 shrink-0">
              <div className="relative group">
                <div className="w-40 h-40 rounded-full border-2 border-dashed border-[#1B4D3E] bg-green-50 flex items-center justify-center overflow-hidden cursor-pointer transition hover:bg-green-100">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <svg
                      className="w-20 h-20 text-[#1B4D3E]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <button
                type="button"
                className="text-[#1B4D3E] text-sm font-semibold mt-4 hover:underline"
              >
                Cambiar foto
              </button>
              <p className="text-xs text-gray-400 mt-2 text-center">
                JPG, PNG o GIF. Máx 5MB.
              </p>
            </div>

            <div className="flex-1 space-y-6 min-w-0">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Matrícula{" "}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <input
                  type="text"
                  name="matricula"
                  value={form.matricula}
                  onChange={handleChange}
                  placeholder="Ej. 24330014"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Carrera{" "}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <select
                  name="carrera_id"
                  value={form.carrera_id}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] bg-white"
                >
                  <option value="">Selecciona tu carrera</option>
                  {carreras.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                {carreras.length === 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    Cargando carreras...
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cuatrimestre{" "}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <select
                  name="cuatrimestre"
                  value={form.cuatrimestre}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] bg-white"
                >
                  <option value="">Selecciona tu cuatrimestre</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => (
                    <option key={c} value={c}>
                      {c}° Cuatrimestre
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Biografía{" "}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <textarea
                  name="biografia"
                  value={form.biografia}
                  onChange={handleChange}
                  placeholder="Ej. Me gusta el desarrollo web y la automatización."
                  rows={5}
                  maxLength={500}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] resize-none transition"
                />
                <p className="text-xs text-gray-400 mt-1 text-right">
                  {form.biografia.length}/500 caracteres
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Color de fondo de tu perfil{" "}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <p className="text-xs text-gray-500 mb-3">
                  Elige un color que te represente.
                </p>
                <div className="flex flex-wrap gap-2">
                  {PALETA_COLORES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, color_fondo_perfil: color })
                      }
                      className={`w-9 h-9 rounded-full transition transform hover:scale-110 ${
                        form.color_fondo_perfil === color
                          ? "ring-2 ring-offset-2 ring-[#1B4D3E]"
                          : ""
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Color ${color}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Privacidad del perfil
                </label>
                <p className="text-xs text-gray-500 mb-3">
                  ¿Quién puede ver tu perfil?
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, perfil_privado: false })}
                    className={`border-2 rounded-lg py-3 px-4 flex items-center justify-center gap-2 transition ${
                      !form.perfil_privado
                        ? "border-[#1B4D3E] bg-green-50"
                        : "border-gray-300 bg-white hover:border-gray-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        !form.perfil_privado
                          ? "border-[#1B4D3E]"
                          : "border-gray-400"
                      }`}
                    >
                      {!form.perfil_privado && (
                        <div className="w-2 h-2 rounded-full bg-[#1B4D3E]"></div>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      Público
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, perfil_privado: true })}
                    className={`border-2 rounded-lg py-3 px-4 flex items-center justify-center gap-2 transition ${
                      form.perfil_privado
                        ? "border-[#1B4D3E] bg-green-50"
                        : "border-gray-300 bg-white hover:border-gray-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        form.perfil_privado
                          ? "border-[#1B4D3E]"
                          : "border-gray-400"
                      }`}
                    >
                      {form.perfil_privado && (
                        <div className="w-2 h-2 rounded-full bg-[#1B4D3E]"></div>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      Privado
                    </span>
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="w-full bg-white text-[#1B4D3E] font-bold py-3.5 rounded-lg border-2 border-[#1B4D3E] hover:bg-green-50 transition"
                >
                  {tienePerfil ? "Cancelar" : "Omitir y configurar más tarde"}
                </button>

                <button
                  type="submit"
                  disabled={loading || tienePerfil === null}
                  className="w-full bg-[#1B4D3E] text-white font-bold py-3.5 rounded-lg hover:bg-[#143d31] transition shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  {tienePerfil === null
                    ? "Cargando perfil..."
                    : loading
                      ? "Guardando..."
                      : tienePerfil
                        ? "Guardar cambios"
                        : "Continuar al inicio"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
