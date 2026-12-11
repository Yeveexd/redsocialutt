"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { API_URL, saveSession } from "@/lib/api";

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("No se pudo conectar con el servidor");
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(", ") : data.message;
    throw new Error(msg || "Ocurrió un error");
  }
  return data;
}

function VerificarForm() {
  const router = useRouter();
  const params = useSearchParams();
  const correo = (params.get("correo") ?? "").trim().toLowerCase();

  const [digitos, setDigitos] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [espera, setEspera] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const reenvioInicial = useRef(false);

  const reenviar = async () => {
    setError("");
    setAviso("");
    try {
      const data = await postJson("/user/verificar/reenviar", { correo_institucional: correo });
      setAviso(data.message ?? "Te enviamos un código nuevo");
      setEspera(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo reenviar");
    }
  };

  // Si viene del login (cuenta sin verificar), mandar un código nuevo una sola vez
  useEffect(() => {
    if (params.get("reenviar") === "1" && correo && !reenvioInicial.current) {
      reenvioInicial.current = true;
      void reenviar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const verificar = async (codigo: string) => {
    setLoading(true);
    setError("");
    try {
      const data = await postJson("/user/verificar", { correo_institucional: correo, codigo });
      saveSession(data.access_token, data.user);
      router.push("/setup-profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código inválido");
      setDigitos(Array(6).fill(""));
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const cambiar = (i: number, valor: string) => {
    const limpio = valor.replace(/\D/g, "");
    const nuevos = [...digitos];
    if (limpio.length > 1) {
      // Pegar el código completo
      limpio.slice(0, 6).split("").forEach((d, k) => (nuevos[k] = d));
    } else {
      nuevos[i] = limpio;
    }
    setDigitos(nuevos);
    const siguiente = Math.min(limpio.length > 1 ? limpio.length : i + 1, 5);
    if (limpio) inputs.current[siguiente]?.focus();
    const codigo = nuevos.join("");
    if (codigo.length === 6 && !loading) void verificar(codigo);
  };

  if (!correo) {
    return (
      <div className="bg-white rounded-3xl shadow-xl p-8 text-center text-sm text-gray-600 animate-fade-up">
        Falta el correo a verificar.{" "}
        <Link href="/register" className="text-[#065F46] font-semibold hover:underline">
          Regístrate
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 animate-fade-up">
      <h2 className="text-xl font-bold text-center text-gray-800 mb-1">Verifica tu correo</h2>
      <p className="text-sm text-gray-500 text-center mb-6">
        Te enviamos un código de 6 dígitos a <b className="text-gray-700">{correo}</b>
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const codigo = digitos.join("");
          if (codigo.length === 6) void verificar(codigo);
        }}
      >
        <div className="flex justify-center gap-2 mb-5">
          {digitos.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={d}
              onChange={(e) => cambiar(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digitos[i] && i > 0) inputs.current[i - 1]?.focus();
              }}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={6}
              autoFocus={i === 0}
              disabled={loading}
              className="w-11 h-13 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 transition"
            />
          ))}
        </div>

        {error && <p className="text-red-500 text-sm text-center mb-3 animate-shake">{error}</p>}
        {aviso && <p className="text-[#065F46] text-sm text-center mb-3">{aviso}</p>}

        <button
          type="submit"
          disabled={loading || digitos.join("").length < 6}
          className="w-full bg-[#065F46] text-white font-bold py-3 rounded-xl hover:bg-[#054d39] transition disabled:opacity-50"
        >
          {loading ? "Verificando..." : "Verificar"}
        </button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-5">
        ¿No te llegó?{" "}
        <button
          type="button"
          onClick={reenviar}
          disabled={espera > 0}
          className="text-[#065F46] font-semibold hover:underline disabled:text-gray-400 disabled:no-underline"
        >
          {espera > 0 ? `Reenviar en ${espera}s` : "Reenviar código"}
        </button>
      </p>
    </div>
  );
}

export default function VerificarPage() {
  return (
    <Suspense fallback={null}>
      <VerificarForm />
    </Suspense>
  );
}
