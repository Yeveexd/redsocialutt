"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_URL, saveSession } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    correo: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const correo = form.correo.trim().toLowerCase();
    const correoValido =
      /^[0-9]{8,10}@uttcampus\.edu\.mx$/.test(correo) ||
      /^[a-zA-Z0-9._%+-]+@utt\.edu\.mx$/.test(correo);

    if (!correoValido) {
      if (!/^[a-zA-Z0-9._%+-]+@(uttcampus\.edu\.mx|utt\.edu\.mx)$/.test(correo)) {
        setError("Solo se permiten correos @uttcampus.edu.mx o @utt.edu.mx");
      } else {
        setError(
          "El correo debe tener formato de matrícula (ej. 24300019@uttcampus.edu.mx)",
        );
      }
      return;
    }

    if (form.password.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres");
      return;
    }

    if (form.password !== form.confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: form.nombre.trim(),
          apellidos: form.apellidos.trim(),
          correo_institucional: form.correo.toLowerCase(),
          password_hash: form.password,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Error al registrar");
      }

      const loginRes = await fetch(`${API_URL}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo_institucional: form.correo.toLowerCase(),
          password_hash: form.password,
        }),
      });

      if (loginRes.ok) {
        const data = await loginRes.json();
        saveSession(data.access_token, data.user);
        router.push("/setup-profile");
      } else {
        router.push("/login?registered=true");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8">
      <h2 className="text-xl font-bold text-center text-gray-800 mb-1">
        Completa tu perfil
      </h2>
      <p className="text-center text-gray-500 text-sm mb-6">
        Crea tu cuenta con tu correo institucional para unirte a Coyotegram.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          name="correo"
          placeholder="24300019@uttcampus.edu.mx"
          value={form.correo}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={form.nombre}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            required
          />
          <input
            type="text"
            name="apellidos"
            placeholder="Apellidos"
            value={form.apellidos}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            required
          />
        </div>

        <input
          type="password"
          name="password"
          placeholder="Contraseña (mín. 12 caracteres)"
          value={form.password}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          required
          minLength={12}
        />
        <input
          type="password"
          name="confirm"
          placeholder="Confirmar contraseña"
          value={form.confirm}
          onChange={handleChange}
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
          {loading ? "Registrando..." : "Crear perfil universitario"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-4">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="text-[#1B4D3E] font-bold hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
