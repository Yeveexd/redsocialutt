"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, saveSession } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const email = correo.trim().toLowerCase();
    const correoValido =
      /^[0-9]{8,10}@uttcampus\.edu\.mx$/.test(email) ||
      /^[a-zA-Z0-9._%+-]+@utt\.edu\.mx$/.test(email);
    if (!correoValido) {
      if (!/^[a-zA-Z0-9._%+-]+@(uttcampus\.edu\.mx|utt\.edu\.mx)$/.test(email)) {
        setError("Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx");
      } else {
        setError(
          "El correo debe tener formato de matrícula (ej. 24300019@uttcampus.edu.mx)",
        );
      }
      return;
    }
    if (!password) {
      setError("Escribe tu contraseña");
      return;
    }

    setLoading(true);

    try {
      let res: Response;
      try {
        res = await fetch(`${API_URL}/user/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            correo_institucional: email,
            password_hash: password,
          }),
        });
      } catch {
        throw new Error(
          "No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.",
        );
      }

      const data = await res.json().catch(() => ({}));

      if (res.status === 403 && data.error === "CORREO_NO_VERIFICADO") {
        router.push(`/verificar?correo=${encodeURIComponent(email)}&reenviar=1`);
        return;
      }

      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message;
        throw new Error(msg || "No se pudo iniciar sesión");
      }

      saveSession(data.access_token, data.user);
      router.push("/home");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8">
      <h2 className="text-xl font-bold text-center text-gray-800 mb-1">
        Tu comunidad te espera
      </h2>
      <p className="text-center text-gray-500 text-sm mb-6">
        Accede con tu cuenta institucional y conecta con la UTT.
      </p>

      <form onSubmit={handleLogin} className="space-y-4">
        <input
          type="email"
          placeholder="tu.correo@uttcampus.edu.mx"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          required
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          required
        />

        {error && (
          <div className="text-red-600 text-xs text-center bg-red-50 border border-red-100 rounded-lg p-2">
            <p>{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#1B4D3E] text-white font-bold py-3 rounded-lg hover:bg-[#143d31] transition disabled:opacity-50"
        >
          {loading ? "Iniciando sesión..." : "Iniciar sesión con UTT"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-4">
        ¿Primera vez aquí?{" "}
        <a
          href="/register"
          className="text-[#1B4D3E] font-bold hover:underline"
        >
          Regístrate
        </a>
      </p>

      <p className="text-center text-sm mt-3">
        <a
          href="/recuperar"
          className="text-[#1B4D3E] font-semibold hover:underline"
        >
          ¿Olvidaste tu contraseña?
        </a>
      </p>
    </div>
  );
}
