"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";

interface Enlace {
  href: string;
  etiqueta: string;
}

// Navegación secundaria de una sección (CAMBIOS.md, 21/08/2026) — reemplaza los botones que
// antes iban en fila debajo del título ("Ver historial", "Imágenes de ejemplo", "Analizar oferta
// puntual", etc.). En desktop es una barra fija a la izquierda del contenido (sticky, no tapa la
// barra de navegación principal porque vive dentro del flujo normal, no con position: fixed); en
// mobile colapsa a una fila horizontal con scroll para no perder el acceso.
//
// Soporta enlaces con ancla ("/ruta#seccion", usados por teoría para navegar entre temas dentro de
// la misma página): además del resaltado por pathname exacto, trackea qué ancla está activa vía
// scroll-spy (IntersectionObserver) y hace scroll suave al hacer clic, en vez de depender de la
// navegación de Link + pathname (que nunca cambia con un hash y por eso el resaltado quedaba
// "muerto" en el intento anterior).
export default function BarraLateralSeccion({ enlaces }: { enlaces: Enlace[] }) {
  const pathname = usePathname();
  const [hashActivo, setHashActivo] = useState("");

  const idsConAncla = enlaces
    .map((enlace) => enlace.href.split("#")[1])
    .filter((id): id is string => Boolean(id));
  const claveIds = idsConAncla.join(",");

  useEffect(() => {
    if (idsConAncla.length === 0) return;

    // No hace falta leer window.location.hash acá: al observar, IntersectionObserver dispara un
    // primer callback con el estado inicial de cada sección (incluida la que el navegador ya
    // scrolleó a la vista si la URL llegó con hash), así que el resaltado inicial sale de ahí.
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas
          .filter((entrada) => entrada.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setHashActivo(`#${visible.target.id}`);
      },
      { rootMargin: "-96px 0px -70% 0px" }
    );

    idsConAncla.forEach((id) => {
      const elemento = document.getElementById(id);
      if (elemento) observador.observe(elemento);
    });

    return () => observador.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveIds]);

  const manejarClicAncla = (id: string) => (evento: MouseEvent<HTMLAnchorElement>) => {
    const elemento = document.getElementById(id);
    if (!elemento) return;
    evento.preventDefault();
    elemento.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    setHashActivo(`#${id}`);
  };

  return (
    <aside className="shrink-0 lg:w-52">
      <nav className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-6 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
        {enlaces.map((enlace) => {
          const [base, id] = enlace.href.split("#");
          const activo = id ? pathname === base && hashActivo === `#${id}` : pathname === enlace.href;
          return (
            <Link
              key={enlace.href}
              href={enlace.href}
              onClick={id ? manejarClicAncla(id) : undefined}
              aria-current={activo ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-2 text-sm font-medium transition-colors lg:block lg:w-full lg:border-0 ${
                activo
                  ? "border-primary bg-primary text-white"
                  : "border-border text-ink hover:bg-primary-tint hover:text-primary"
              }`}
            >
              {enlace.etiqueta}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
