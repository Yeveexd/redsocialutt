"use client";

import { useState } from "react";
import { apiFetch, errorMessage, type ReportTargetType } from "@/lib/api";

const MOTIVOS_SUGERIDOS: Record<ReportTargetType, string[]> = {
  publicacion: [
    "Contenido inapropiado u ofensivo",
    "Acoso o intimidación",
    "Spam o publicidad engañosa",
    "Información falsa",
    "Otro motivo",
  ],
  cuenta: [
    "Suplantación de identidad",
    "Acoso o comportamiento abusivo",
    "Cuenta falsa o spam",
    "Contenido inapropiado en el perfil",
    "Otro motivo",
  ],
  comentario: [
    "Discurso de odio o insultos",
    "Acoso o intimidación",
    "Spam",
    "Información falsa",
    "Otro motivo",
  ],
  conversacion: [
    "Acoso o amenazas en el chat",
    "Mensajes ofensivos o inapropiados",
    "Spam o estafa",
    "Suplantación de identidad",
    "Otro motivo",
  ],
  grupo: [
    "Contenido inapropiado",
    "Spam o estafa",
    "Acoso",
    "Otro motivo",
  ],
};

const TITULOS: Record<ReportTargetType, string> = {
  publicacion: "Reportar publicación",
  cuenta: "Reportar cuenta",
  comentario: "Reportar comentario",
  conversacion: "Reportar conversación",
  grupo: "Reportar grupo",
};

export default function ReportModal({
  tipo,
  objetivoId,
  subtitulo,
  onClose,
  onSubmitted,
}: {
  tipo: ReportTargetType;
  objetivoId: string;
  subtitulo?: string;
  onClose: () => void;
  onSubmitted?: () => void;
}) {
  const motivos = MOTIVOS_SUGERIDOS[tipo];
  const [motivoSeleccionado, setMotivoSeleccionado] = useState(motivos[0]);
  const [motivoPersonalizado, setMotivoPersonalizado] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const motivoFinal =
    motivoSeleccionado === "Otro motivo"
      ? motivoPersonalizado.trim()
      : motivoSeleccionado;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivoFinal) {
      setError("Indica el motivo del reporte");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/reports", {
        method: "POST",
        json: {
          tipo,
          objetivo_id: objetivoId,
          motivo: motivoFinal,
          descripcion: descripcion.trim() || undefined,
        },
      });
      setSent(true);
      onSubmitted?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">{TITULOS[tipo]}</h3>
            {subtitulo && (
              <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">
                {subtitulo}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        {sent ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#065F46] flex items-center justify-center mx-auto text-xl">
              ✓
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Reporte enviado</h4>
              <p className="text-xs text-gray-500 mt-1">
                Gracias por ayudarnos a mantener segura la comunidad UTT. Un
                administrador revisará tu reporte pronto.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-[#065F46] text-white text-sm font-semibold rounded-xl hover:bg-emerald-900 transition"
            >
              Entendido
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-700">
                ¿Por qué quieres reportar esto?
              </p>
              <div className="space-y-1.5">
                {motivos.map((m) => (
                  <label
                    key={m}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs cursor-pointer transition ${
                      motivoSeleccionado === m
                        ? "border-[#065F46] bg-[#ECFDF5] text-[#065F46] font-semibold"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="motivo"
                      value={m}
                      checked={motivoSeleccionado === m}
                      onChange={() => setMotivoSeleccionado(m)}
                      className="accent-[#065F46]"
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
            </div>

            {motivoSeleccionado === "Otro motivo" && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Especifica el motivo *
                </label>
                <input
                  type="text"
                  value={motivoPersonalizado}
                  onChange={(e) => setMotivoPersonalizado(e.target.value)}
                  maxLength={250}
                  placeholder="Describe brevemente el motivo..."
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#065F46]"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Detalles adicionales{" "}
                <span className="text-gray-400 font-normal">(opcional)</span>
              </label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                maxLength={440}
                rows={3}
                placeholder="Agrega contexto que ayude a revisar este reporte..."
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#065F46] resize-none"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting || !motivoFinal}
                className="flex-1 py-2.5 bg-red-600 text-white text-xs font-semibold rounded-xl hover:bg-red-700 transition disabled:opacity-50"
              >
                {submitting ? "Enviando..." : "Enviar reporte"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
