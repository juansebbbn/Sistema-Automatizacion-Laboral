"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

// Se llega con ?motivo=sesion_vencida desde /api/auth/sesion-invalida (lib/api-cliente.ts,
// CAMBIOS.md 19/08/2026) cuando el JWT guardado ya no es válido — sin este aviso, el usuario
// solo veía el formulario de login vacío sin entender por qué lo sacaron de la app. Aislado en su
// propio componente + Suspense porque useSearchParams lo exige fuera de una página 100% estática.
function AvisoSesionVencida() {
  const sesionVencida = useSearchParams().get("motivo") === "sesion_vencida";
  if (!sesionVencida) return null;
  return (
    <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
      Tu sesión venció o ya no es válida — iniciá sesión de nuevo.
    </p>
  );
}

export default function PaginaLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function manejarEnvio(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setCargando(true);

    const respuesta = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    setCargando(false);

    if (!respuesta.ok) {
      setError("Email o contraseña incorrectos.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4">
      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-sm space-y-4 rounded-lg border border-neutral-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-neutral-900">Iniciar sesión</h1>

        <Suspense fallback={null}>
          <AvisoSesionVencida />
        </Suspense>

        <div className="space-y-1">
          <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={cargando}
          className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {cargando ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="text-center text-sm text-neutral-600">
          ¿Todavía no tenés cuenta?{" "}
          <Link href="/registro" className="font-medium text-neutral-900 hover:underline">
            Crear cuenta
          </Link>
        </p>
      </form>
    </main>
  );
}
