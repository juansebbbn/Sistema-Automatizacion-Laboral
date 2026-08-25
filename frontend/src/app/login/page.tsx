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
    <main className="landing-hero relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Pedido puntual: el fondo se sentía "muy vacío" — un resplandor sutil detrás de la card,
          en vez de gradiente liso, sin tocar .landing-hero (la comparte /, y ahí ya tiene su
          propia composición). Reusa --color-primary-light, el mismo tono que ya usa
          components/landing/ComoFunciona.tsx, para no inventar un color nuevo. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 620px 620px at 50% 28%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 65%)",
        }}
      />

      <Link
        href="/"
        className="absolute left-4 top-4 z-10 rounded-md px-3 py-1.5 font-data text-xs font-medium uppercase tracking-wide text-white/80 transition-colors hover:text-white sm:left-6 sm:top-6"
      >
        ← Volver
      </Link>

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        <Link
          href="/"
          className="mb-4 rounded-sm font-display text-4xl font-bold tracking-tight text-orange-400"
        >
          marca·personal
        </Link>
        <p className="mb-8 max-w-[26ch] text-balance text-center text-sm leading-relaxed text-white/70">
          Tu perfil, tu contenido y tus contactos, donde los dejaste.
        </p>

        <form
          onSubmit={manejarEnvio}
          className="w-full space-y-4 rounded-lg border border-border bg-white p-8 shadow-[0_30px_60px_-20px_rgba(11,31,58,0.45)]"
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

        <Link href="/como-funciona" className="mt-6 text-xs text-white/60 transition-colors hover:text-white">
          Ver cómo funciona →
        </Link>
      </div>
    </main>
  );
}
