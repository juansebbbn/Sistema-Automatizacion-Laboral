"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const ENLACES = [
  { href: "/", etiqueta: "Inicio" },
  { href: "/teoria", etiqueta: "Teoría" },
  { href: "/onboarding", etiqueta: "Onboarding" },
  { href: "/perfil", etiqueta: "Auditor de perfil" },
  { href: "/contenido", etiqueta: "Contenido" },
  { href: "/ofertas", etiqueta: "Ofertas" },
  { href: "/networking", etiqueta: "Networking" },
];

// CAMBIOS.md (19/08/2026): la barra original no tenía versión mobile — a partir de ~7 links,
// "Auditor de perfil" quedaba cortado y pegado contra "Cerrar sesión" sin wrap ni menú, dejando
// varios módulos inalcanzables en pantallas chicas. Se resuelve con un menú hamburguesa <768px
// y resaltando el link activo (usePathname) para que siempre quede claro en qué sección se está.
export default function BarraNavegacion() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);

  async function cerrarSesion() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function esActivo(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <nav className="border-b border-neutral-200 bg-white px-4 sm:px-6">
      <div className="flex items-center justify-between py-3">
        <div className="hidden gap-1 md:flex">
          {ENLACES.map((enlace) => (
            <a
              key={enlace.href}
              href={enlace.href}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                esActivo(enlace.href)
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              }`}
            >
              {enlace.etiqueta}
            </a>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-label="Abrir menú de navegación"
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 md:hidden"
        >
          <span aria-hidden className="text-lg leading-none">
            {menuAbierto ? "✕" : "☰"}
          </span>
          Menú
        </button>

        <button
          onClick={cerrarSesion}
          className="hidden whitespace-nowrap text-sm text-neutral-500 hover:text-neutral-900 md:block"
        >
          Cerrar sesión
        </button>
      </div>

      {menuAbierto && (
        <div className="flex flex-col gap-1 border-t border-neutral-200 py-3 md:hidden">
          {ENLACES.map((enlace) => (
            <a
              key={enlace.href}
              href={enlace.href}
              onClick={() => setMenuAbierto(false)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                esActivo(enlace.href)
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {enlace.etiqueta}
            </a>
          ))}
          <button
            onClick={cerrarSesion}
            className="mt-1 rounded-md px-3 py-2 text-left text-sm text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </nav>
  );
}
