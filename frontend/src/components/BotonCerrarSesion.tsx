"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

// Separado de BarraNavegacion para poder reutilizar el mismo botón/lógica en la página /cuenta
// (CAMBIOS.md: el ícono de usuario de la barra dejó de cerrar sesión directo y ahora navega a
// /cuenta — "cerrar sesión" pasó a ser una acción propia, con su ícono al lado).
export function IconoCerrarSesion({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l3 3m0 0-3 3m3-3H3"
      />
    </svg>
  );
}

interface BotonCerrarSesionProps {
  className?: string;
  children?: ReactNode;
}

export default function BotonCerrarSesion({ className, children }: BotonCerrarSesionProps) {
  const router = useRouter();

  async function cerrarSesion() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" onClick={cerrarSesion} className={className}>
      {children}
    </button>
  );
}
