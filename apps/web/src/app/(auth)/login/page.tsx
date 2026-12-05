"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!correo.endsWith("@uttcampus.edu.mx") && !correo.endsWith("@utt.edu.mx")) {
      setError("Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo_institucional: correo.toLowerCase(),
          password_hash: password,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Credenciales incorrectas");
      }

      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/profile/me");
    } catch (err: any) {
      setError(err.message);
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
          minLength={12}
        />

        {error && <p className="text-red-500 text-xs text-center">{error}</p>}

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
    </div>
  );
}
