"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";

interface Enlace {
  href: string;
  etiqueta: string;
}

// Icono de "panel lateral" — el mismo símbolo que usan VS Code/Notion/GitHub para "mostrar/ocultar
// barra lateral", mucho más reconocible que «/» a secas (pedido puntual: el botón anterior "no era
// descriptivo"). Solo ícono en el botón (sin texto al lado, pedido explícito) — la descripción
// para lectores de pantalla queda en aria-label/title, no en contenido visible.
function IconoBarraLateral({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path strokeLinecap="round" d="M9.5 4.5v15" />
    </svg>
  );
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
//
// Pedido puntual (PROGRESO.md, 22/08/2026): la barra tiene que poder ocultarse — sobre todo desde
// que las tablas estilo Excel de los trackers son bien anchas y compiten por el mismo espacio
// horizontal. La preferencia se guarda en localStorage (una sola clave global, no por sección: es
// una preferencia de "cómo quiero ver la app", no un dato) para que no se resetee al navegar entre
// sub-páginas de una sección — este componente se remonta en cada página nueva, así que sin
// localStorage la barra volvería a aparecer todo el tiempo.
const CLAVE_OCULTA = "barra-lateral-oculta";

export default function BarraLateralSeccion({ enlaces }: { enlaces: Enlace[] }) {
  const pathname = usePathname();
  const [hashActivo, setHashActivo] = useState("");
  const [oculta, setOculta] = useState(false);

  useEffect(() => {
    // Leer localStorage recién en el efecto (no en un initializer de useState) es a propósito:
    // el server-render siempre arranca "visible" (no hay localStorage en el servidor), así que
    // sincronizar la preferencia real después del mount evita un mismatch de hidratación. Es
    // justo el caso de uso que un efecto tiene que cubrir (sincronizar con un sistema externo al
    // montar), aunque el linter lo marque por default.
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOculta(localStorage.getItem(CLAVE_OCULTA) === "1");
    } catch {
      // localStorage puede no estar disponible (modo privado, storage bloqueado) — se queda
      // visible por defecto, no es un caso que valga la pena romper el render por él.
    }
  }, []);

  function alternarOculta() {
    setOculta((anterior) => {
      const nuevo = !anterior;
      try {
        localStorage.setItem(CLAVE_OCULTA, nuevo ? "1" : "0");
      } catch {
        // ver comentario de arriba — el toggle en memoria funciona igual aunque no persista.
      }
      return nuevo;
    });
  }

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

  if (oculta) {
    return (
      <div className="shrink-0">
        <button
          type="button"
          onClick={alternarOculta}
          aria-label="Mostrar secciones"
          title="Mostrar secciones"
          className="flex items-center justify-center rounded-md border border-white/15 p-2 text-shell-muted transition-colors hover:bg-white/10 hover:text-shell-ink lg:sticky lg:top-6"
        >
          <IconoBarraLateral className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <aside className="shrink-0 lg:w-56 lg:border-r lg:border-white/10 lg:pr-4">
      <nav className="flex items-center gap-2 overflow-x-auto pb-1 lg:sticky lg:top-6 lg:flex-col lg:items-stretch lg:gap-1 lg:overflow-visible lg:pb-0">
        <button
          type="button"
          onClick={alternarOculta}
          aria-label="Ocultar secciones"
          title="Ocultar secciones"
          className="flex shrink-0 items-center justify-center rounded-md border border-white/15 p-2 text-shell-muted transition-colors hover:bg-white/10 hover:text-shell-ink lg:mb-1 lg:self-start"
        >
          <IconoBarraLateral className="h-4 w-4" />
        </button>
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
                  ? "border-white bg-white text-primary-dark"
                  : "border-white/15 text-shell-muted hover:bg-white/10 hover:text-shell-ink"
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
