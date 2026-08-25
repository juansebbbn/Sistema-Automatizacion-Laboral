"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PaginaRegistro() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function manejarEnvio(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    const respuesta = await fetch("/api/auth/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setCargando(false);

    if (!respuesta.ok) {
      const cuerpo = await respuesta.json().catch(() => null);
      setError(cuerpo?.error ?? "No se pudo completar el registro.");
      return;
    }

    router.push("/onboarding");
    router.refresh();
  }

  return (
    <main className="landing-hero relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Pedido puntual: el fondo se sentía "muy vacío" — mismo resplandor sutil que login/page.tsx,
          sin tocar .landing-hero (la comparte /). Reusa --color-primary-light. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 620px 620px at 50% 24%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 65%)",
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
        <p className="mb-8 max-w-[30ch] text-balance text-center text-sm leading-relaxed text-white/70">
          Armá tu perfil de marca, buscá ofertas y generá contenido — todo en un solo lugar.
        </p>

        <form
          onSubmit={manejarEnvio}
          className="w-full space-y-4 rounded-lg border border-border bg-white p-8 shadow-[0_30px_60px_-20px_rgba(11,31,58,0.45)]"
        >
          <h1 className="text-xl font-semibold text-ink">Crear cuenta</h1>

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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-xs text-slate-soft">Mínimo 8 caracteres.</p>
          </div>

          <div className="space-y-1">
            <label htmlFor="confirmarPassword" className="block text-sm font-medium text-ink">
              Confirmar contraseña
            </label>
            <input
              id="confirmarPassword"
              type="password"
              required
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {cargando ? "Creando cuenta..." : "Crear cuenta"}
          </button>

          <p className="text-center text-sm text-slate">
            ¿Ya tenés cuenta?{" "}
            <Link href="/login" className="font-medium text-ink hover:underline">
              Iniciar sesión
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
