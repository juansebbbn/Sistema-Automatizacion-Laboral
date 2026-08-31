"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BotonCerrarSesion, { IconoCerrarSesion } from "@/components/BotonCerrarSesion";

// CAMBIOS.md (20/08/2026): se saca "Inicio" (ya no hay dashboard propio, "/" redirige directo a
// /onboarding) y Teoría pasa al final — es contenido de referencia/consulta, no un paso de flujo
// de trabajo como el resto, así que tiene más sentido al final que compitiendo por el primer lugar.
//
// CAMBIOS.md (21/08/2026): el hub genérico /trackers desaparece — cada tracker vive dentro de su
// sección natural (el de contenido en Contenido, el de candidaturas en Ofertas) salvo el de
// contactos, que no tenía una sección propia y ahora es el módulo Networking.
//
// CAMBIOS.md (21/08/2026): orden pedido explícitamente por el usuario — Onboarding primero,
// después el flujo de trabajo principal (Ofertas, Contenido, Networking) y por último las
// secciones de referencia/consulta (Auditor de perfil, Teoría).
//
// CAMBIOS.md (21/08/2026): "Onboarding" → "Primeros pasos" y "Networking" → "Contactos", pedido
// explícito de reemplazar esos dos préstamos del inglés por una alternativa en español (regla de
// CLAUDE.md sección 0: todo el código, y en particular lo que ve el usuario, va en español). Las
// rutas (`/onboarding`, `/networking`) y los nombres internos (componentes, tipos, paquetes del
// backend) no se tocaron — el pedido fue puntual sobre el nombre visible, no sobre la URL ni la
// arquitectura, y renombrar eso hubiese sido un cambio mucho más grande e innecesario para lo
// pedido.
// CAMBIOS.md (27/08/2026): los 4 trackers (candidaturas, contenido, contactos, empresas) se
// juntaron en la sección nueva "Seguimiento" — se agrega acá, después de "Primeros pasos", porque
// es donde el usuario vuelve seguido. "Contactos" pasa a apuntar directo a /networking (la carga
// de CSV/alta manual, único contenido que le quedó a esa sección tras mudar el tracker) — ya no
// necesita el `prefijoActivo` que tenía antes (apuntaba a /networking/tracker, más profundo que la
// raíz de la sección), así que se sacó ese campo entero de ENLACES. "Empresas" sigue en /empresas,
// que ahora es directamente el mapa (el tracker se mudó a /seguimiento/empresas).
//
// CAMBIOS.md (27/08/2026): "Auditor de perfil" y "Teoría" se sacan de este listado a pedido del
// usuario — pierden visibilidad en la barra, pero las rutas (/perfil, /teoria) y sus componentes
// siguen intactos, no se borró nada. Si se quiere revertir, alcanza con volver a agregar esas dos
// entradas acá.
//
// CAMBIOS.md (27/08/2026): "Seguimiento" pasa al final del listado, pedido explícito del usuario.
const ENLACES = [
  { href: "/onboarding", etiqueta: "Primeros pasos" },
  { href: "/ofertas", etiqueta: "Ofertas" },
  { href: "/contenido", etiqueta: "Contenido" },
  { href: "/networking", etiqueta: "Contactos" },
  { href: "/empresas", etiqueta: "Empresas" },
  { href: "/seguimiento", etiqueta: "Seguimiento" },
];

// Iconos funcionales (documentacion/DISENO.md: "sin iconografía decorativa ni ilustraciones — los
// únicos símbolos son funcionales", ya lo cumplían el ✕/☰ del menú mobile y el ✓ del onboarding).
// Trazo simple en currentColor para heredar el color del texto que los rodea, sin sumar una
// librería de iconos completa (mismo criterio en IconoCerrarSesion, components/BotonCerrarSesion.tsx).
function IconoCampana({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
      />
    </svg>
  );
}

function IconoUsuario({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.982 18.725a7.488 7.488 0 0 0-11.963 0M12 15.75a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
      />
    </svg>
  );
}

// CAMBIOS.md (19/08/2026): la barra original no tenía versión mobile — a partir de ~7 links,
// "Auditor de perfil" quedaba cortado y pegado contra "Cerrar sesión" sin wrap ni menú, dejando
// varios módulos inalcanzables en pantallas chicas. Se resuelve con un menú hamburguesa <768px
// y resaltando el link activo (usePathname) para que siempre quede claro en qué sección se está.
//
// CAMBIOS.md (20/08/2026): identidad "Azul Trayectoria" — la sección activa pasa de negro a azul
// primario, se agrega la marca a la izquierda (antes no existía ningún ancla visual de identidad
// en la barra). El foco visible de cada link/botón lo cubre la regla global :focus-visible de
// globals.css, no hace falta repetirla acá.
//
// Pedido del usuario: la app logueada pasa a compartir el fondo azul del landing (ver "body" en
// globals.css) — esta barra queda transparente sobre ese degradé en vez de blanca, con texto
// claro (--color-shell-ink/--color-shell-muted). El estado activo se invierte a "pill" blanca con
// texto azul oscuro (antes azul con texto blanco) porque un acento del mismo azul del fondo no se
// notaba — mismo criterio de contraste que usa el propio landing para sus botones sobre el degradé.
export default function BarraNavegacion() {
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);

  function esActivo(href: string) {
    return pathname.startsWith(href);
  }

  return (
    <nav className="border-b border-white/10 px-4 sm:px-6">
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-6">
          <Link href="/onboarding" className="rounded-sm font-display text-[15px] font-bold tracking-tight text-orange-400">
            marca·personal
          </Link>

          <div className="hidden gap-1 md:flex">
            {ENLACES.map((enlace) => {
              const activo = esActivo(enlace.href);
              return (
                <a
                  key={enlace.href}
                  href={enlace.href}
                  aria-current={activo ? "page" : undefined}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    activo
                      ? "bg-white text-primary-dark"
                      : "text-shell-muted hover:bg-white/10 hover:text-shell-ink"
                  }`}
                >
                  {enlace.etiqueta}
                </a>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-label="Abrir menú de navegación"
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-shell-ink hover:bg-white/10 md:hidden"
        >
          <span aria-hidden className="text-lg leading-none">
            {menuAbierto ? "✕" : "☰"}
          </span>
          Menú
        </button>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/notificaciones"
            aria-label="Notificaciones"
            aria-current={esActivo("/notificaciones") ? "page" : undefined}
            className={`rounded-md p-1.5 transition-colors ${
              esActivo("/notificaciones")
                ? "bg-white text-primary-dark"
                : "text-shell-muted hover:bg-white/10 hover:text-shell-ink"
            }`}
          >
            <IconoCampana className="h-5 w-5" />
          </Link>
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            aria-current={esActivo("/cuenta") ? "page" : undefined}
            className={`rounded-md p-1.5 transition-colors ${
              esActivo("/cuenta")
                ? "bg-white text-primary-dark"
                : "text-shell-muted hover:bg-white/10 hover:text-shell-ink"
            }`}
          >
            <IconoUsuario className="h-5 w-5" />
          </Link>
          <BotonCerrarSesion
            className="rounded-md p-1.5 text-shell-muted transition-colors hover:bg-white/10 hover:text-shell-ink"
          >
            <span className="sr-only">Cerrar sesión</span>
            <IconoCerrarSesion className="h-5 w-5" />
          </BotonCerrarSesion>
        </div>
      </div>

      {menuAbierto && (
        <div className="flex flex-col gap-1 border-t border-white/10 py-3 md:hidden">
          {ENLACES.map((enlace) => {
            const activo = esActivo(enlace.href);
            return (
              <a
                key={enlace.href}
                href={enlace.href}
                onClick={() => setMenuAbierto(false)}
                aria-current={activo ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  activo ? "bg-white text-primary-dark" : "text-shell-ink hover:bg-white/10"
                }`}
              >
                {enlace.etiqueta}
              </a>
            );
          })}
          <a
            href="/notificaciones"
            onClick={() => setMenuAbierto(false)}
            aria-current={esActivo("/notificaciones") ? "page" : undefined}
            className={`mt-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
              esActivo("/notificaciones") ? "bg-white text-primary-dark" : "text-shell-ink hover:bg-white/10"
            }`}
          >
            <IconoCampana className="h-4 w-4" />
            Notificaciones
          </a>
          <a
            href="/cuenta"
            onClick={() => setMenuAbierto(false)}
            aria-current={esActivo("/cuenta") ? "page" : undefined}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
              esActivo("/cuenta") ? "bg-white text-primary-dark" : "text-shell-ink hover:bg-white/10"
            }`}
          >
            <IconoUsuario className="h-4 w-4" />
            Mi cuenta
          </a>
          <BotonCerrarSesion className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-shell-muted hover:bg-white/10 hover:text-shell-ink">
            <IconoCerrarSesion className="h-4 w-4" />
            Cerrar sesión
          </BotonCerrarSesion>
        </div>
      )}
    </nav>
  );
}
