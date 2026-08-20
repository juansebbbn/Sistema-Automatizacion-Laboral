"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// CAMBIOS.md (20/08/2026): se saca "Inicio" (ya no hay dashboard propio, "/" redirige directo a
// /onboarding) y Teoría pasa al final — es contenido de referencia/consulta, no un paso de flujo
// de trabajo como el resto, así que tiene más sentido al final que compitiendo por el primer lugar.
const ENLACES = [
  { href: "/onboarding", etiqueta: "Onboarding" },
  { href: "/perfil", etiqueta: "Auditor de perfil" },
  { href: "/contenido", etiqueta: "Contenido" },
  { href: "/ofertas", etiqueta: "Ofertas" },
  { href: "/networking", etiqueta: "Networking" },
  { href: "/teoria", etiqueta: "Teoría" },
];

// CAMBIOS.md (19/08/2026): la barra original no tenía versión mobile — a partir de ~7 links,
// "Auditor de perfil" quedaba cortado y pegado contra "Cerrar sesión" sin wrap ni menú, dejando
// varios módulos inalcanzables en pantallas chicas. Se resuelve con un menú hamburguesa <768px
// y resaltando el link activo (usePathname) para que siempre quede claro en qué sección se está.
//
// CAMBIOS.md (20/08/2026): identidad "Azul Trayectoria" (documentacion/DISENO.md) — la sección
// activa pasa de negro a azul primario, se agrega la marca a la izquierda (antes no existía
// ningún ancla visual de identidad en la barra). El foco visible de cada link/botón lo cubre la
// regla global :focus-visible de globals.css, no hace falta repetirla acá.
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
    return pathname.startsWith(href);
  }

  return (
    <nav className="border-b border-border bg-white px-4 sm:px-6">
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-6">
          <Link href="/onboarding" className="rounded-sm font-display text-[15px] font-bold tracking-tight text-primary">
            marca·personal
          </Link>

          <div className="hidden gap-1 md:flex">
            {ENLACES.map((enlace) => (
              <a
                key={enlace.href}
                href={enlace.href}
                aria-current={esActivo(enlace.href) ? "page" : undefined}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  esActivo(enlace.href)
                    ? "bg-primary text-white"
                    : "text-slate hover:bg-primary-tint hover:text-primary"
                }`}
              >
                {enlace.etiqueta}
              </a>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-label="Abrir menú de navegación"
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-ink hover:bg-primary-tint md:hidden"
        >
          <span aria-hidden className="text-lg leading-none">
            {menuAbierto ? "✕" : "☰"}
          </span>
          Menú
        </button>

        <button
          onClick={cerrarSesion}
          className="hidden whitespace-nowrap rounded-sm text-sm text-slate-soft hover:text-primary md:block"
        >
          Cerrar sesión
        </button>
      </div>

      {menuAbierto && (
        <div className="flex flex-col gap-1 border-t border-border py-3 md:hidden">
          {ENLACES.map((enlace) => (
            <a
              key={enlace.href}
              href={enlace.href}
              onClick={() => setMenuAbierto(false)}
              aria-current={esActivo(enlace.href) ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                esActivo(enlace.href) ? "bg-primary text-white" : "text-ink hover:bg-primary-tint"
              }`}
            >
              {enlace.etiqueta}
            </a>
          ))}
          <button
            onClick={cerrarSesion}
            className="mt-1 rounded-md px-3 py-2 text-left text-sm text-slate-soft hover:bg-primary-tint hover:text-primary"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </nav>
  );
}
