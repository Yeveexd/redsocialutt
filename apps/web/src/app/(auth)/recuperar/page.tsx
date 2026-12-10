"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch, errorMessage } from "@/lib/api";

const CORREO_VALIDO =
  /^(?:[0-9]{8,10}@uttcampus\.edu\.mx|[a-zA-Z0-9._%+-]+@utt\.edu\.mx)$/;

export default function RecuperarPage() {
  const [paso, setPaso] = useState<1 | 2>(1);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);

  const email = correo.trim().toLowerCase();

  const pedirCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!CORREO_VALIDO.test(email)) {
      setError("Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/user/password/forgot", {
        method: "POST",
        json: { correo_institucional: email },
      });
      setPaso(2);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const cambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!/^[0-9]{6}$/.test(codigo.trim())) {
      setError("El código debe tener 6 dígitos");
      return;
    }

    if (password.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres");
      return;
    }

    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/user/password/reset", {
        method: "POST",
        json: {
          correo_institucional: email,
          codigo: codigo.trim(),
          password_nueva: password,
        },
      });
      setListo(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (listo) {
    return (
      <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Contraseña actualizada
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          Ya puedes iniciar sesión con tu contraseña nueva.
        </p>
        <Link
          href="/login"
          className="block w-full bg-[#1B4D3E] text-white font-bold py-3 rounded-lg hover:bg-[#143d31] transition"
        >
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8">
      <h2 className="text-xl font-bold text-center text-gray-800 mb-1">
        {paso === 1 ? "Recupera tu cuenta" : "Escribe el código"}
      </h2>
      <p className="text-center text-gray-500 text-sm mb-6">
        {paso === 1
          ? "Te enviaremos un código de 6 dígitos a tu correo institucional."
          : `Enviamos un código a ${email}. Vence en 15 minutos.`}
      </p>

      {paso === 1 ? (
        <form onSubmit={pedirCodigo} className="space-y-4">
          <input
            type="email"
            placeholder="tu.correo@uttcampus.edu.mx"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            required
          />

          {error && (
            <div className="text-red-600 text-xs text-center bg-red-50 border border-red-100 rounded-lg p-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1B4D3E] text-white font-bold py-3 rounded-lg hover:bg-[#143d31] transition disabled:opacity-50"
          >
            {loading ? "Enviando..." : "Enviar código"}
          </button>
        </form>
      ) : (
        <form onSubmit={cambiarPassword} className="space-y-4">
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Código de 6 dígitos"
            value={codigo}
            onChange={(e) =>
              setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            required
          />
          <input
            type="password"
            placeholder="Contraseña nueva (mínimo 12 caracteres)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            required
          />
          <input
            type="password"
            placeholder="Confirma la contraseña"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            required
          />

          {error && (
            <div className="text-red-600 text-xs text-center bg-red-50 border border-red-100 rounded-lg p-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1B4D3E] text-white font-bold py-3 rounded-lg hover:bg-[#143d31] transition disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Cambiar contraseña"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPaso(1);
              setError("");
            }}
            className="w-full text-sm text-gray-500 hover:underline"
          >
            Usar otro correo
          </button>
        </form>
      )}

      <p className="text-center text-sm text-gray-600 mt-4">
        <Link
          href="/login"
          className="text-[#1B4D3E] font-bold hover:underline"
        >
          Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}
