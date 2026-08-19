"use client";

import { useRouter } from "next/navigation";

const ENLACES = [
  { href: "/", etiqueta: "Inicio" },
  { href: "/teoria", etiqueta: "Teoría" },
  { href: "/onboarding", etiqueta: "Onboarding" },
  { href: "/perfil", etiqueta: "Auditor de perfil" },
  { href: "/contenido", etiqueta: "Contenido" },
  { href: "/ofertas", etiqueta: "Ofertas" },
  { href: "/networking", etiqueta: "Networking" },
];

export default function BarraNavegacion() {
  const router = useRouter();

  async function cerrarSesion() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-3">
      <div className="flex gap-4 overflow-x-auto text-sm text-neutral-700">
        {ENLACES.map((enlace) => (
          <a key={enlace.href} href={enlace.href} className="whitespace-nowrap hover:text-neutral-900">
            {enlace.etiqueta}
          </a>
        ))}
      </div>
      <button
        onClick={cerrarSesion}
        className="whitespace-nowrap text-sm text-neutral-500 hover:text-neutral-900"
      >
        Cerrar sesión
      </button>
    </nav>
  );
}
