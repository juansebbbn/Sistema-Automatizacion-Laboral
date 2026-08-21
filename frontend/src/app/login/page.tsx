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
    <p className="rounded-md bg-amber-tint px-3 py-2 text-sm text-amber">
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

    router.push("/onboarding");
    router.refresh();
  }

  return (
    <main className="landing-hero flex min-h-screen flex-col items-center justify-center px-4">
      <Link
        href="/"
        className="mb-8 rounded-sm font-display text-2xl font-bold tracking-tight text-white"
      >
        marca·personal
      </Link>

      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-ink">Iniciar sesión</h1>

        <Suspense fallback={null}>
          <AvisoSesionVencida />
        </Suspense>

        <div className="space-y-1">
          <label htmlFor="email" className="block text-sm font-medium text-ink">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="block text-sm font-medium text-ink">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={cargando}
          className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {cargando ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="text-center text-sm text-slate">
          ¿Todavía no tenés cuenta?{" "}
          <Link href="/registro" className="font-medium text-ink hover:underline">
            Crear cuenta
          </Link>
        </p>
      </form>
    </main>
  );
}
