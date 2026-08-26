"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import TarjetaOferta from "./TarjetaOferta";
import type { KeywordBusqueda, OfertaResultado } from "@/lib/tipos";

const REGIONES = [
  { valor: "", etiqueta: "Todas" },
  { valor: "latam", etiqueta: "LATAM" },
  { valor: "europa", etiqueta: "Europa" },
  { valor: "norteamerica", etiqueta: "Norteamérica" },
  { valor: "asia", etiqueta: "Asia" },
  { valor: "global", etiqueta: "Global / remoto" },
];

// LinkedIn/Indeed/Glassdoor no están acá a propósito (CAMBIOS.md): probado contra las APIs reales
// de Adzuna y Jooble, ninguna de las dos expone de qué plataforma vino cada oferta cuando esa
// plataforma es una de esas tres (son cerradas, no sindican a agregadores). JSearch (RapidAPI) sí
// expone el publisher real incluyendo LinkedIn, pero esa fuente todavía no tiene cliente
// implementado — cuando lo tenga, esas opciones vuelven acá.
//
// Refactor de /ofertas: "Otras" (que antes agrupaba Adzuna+Jooble bajo una sola etiqueta) se separó
// en las dos plataformas reales — ya funcionan con datos verificados, no hacía falta esconderlas.
const PLATAFORMAS = [
  { valor: "", etiqueta: "Todas" },
  { valor: "getonboard", etiqueta: "Get on Board" },
  { valor: "torre", etiqueta: "Torre.ai" },
  { valor: "arbeitnow", etiqueta: "Arbeitnow" },
  { valor: "remoteok", etiqueta: "RemoteOK" },
  { valor: "adzuna", etiqueta: "Adzuna" },
  { valor: "jooble", etiqueta: "Jooble" },
];

// Orden fijo de la sección "Por plataforma" — solo estas 4 tienen cliente implementado y traen
// datos reales hoy (Get on Board/Torre están declaradas en PLATAFORMAS para el filtro, pero su
// integración no existe todavía, así que nunca van a aparecer acá con resultados).
const ORDEN_PLATAFORMAS_AGRUPADO = ["arbeitnow", "remoteok", "adzuna", "jooble"];
const ETIQUETAS_PLATAFORMA: Record<string, string> = {
  arbeitnow: "Arbeitnow",
  remoteok: "RemoteOK",
  adzuna: "Adzuna",
  jooble: "Jooble",
};

const MAXIMO_POR_SECCION = 5;

function ordenarPorScore(ofertas: OfertaResultado[]): OfertaResultado[] {
  return [...ofertas].sort((a, b) => b.scoreCompatibilidad - a.scoreCompatibilidad);
}

// Refactor de /ofertas (pedido puntual del usuario, 26/08/2026): el cartel de "elegí tus filtros"
// pasa a vivir debajo del box de filtros (antes competía por espacio con los resultados a la
// derecha) — así la columna izquierda queda "filtros + cartel" apiladas, y la box de keywords a la
// derecha se estira (`h-full`, con `align-items: stretch` que ya es el default de CSS grid) para
// igualar la altura de esas dos juntas, sin necesidad de calcular un pixel a mano. Los resultados
// (agrupados por plataforma) bajan a una sección aparte, a todo el ancho, separada por una línea
// horizontal — ya no compiten por el espacio angosto de la columna derecha.
export default function PanelBusquedaOfertas({ keywordsIniciales }: { keywordsIniciales: KeywordBusqueda[] }) {
  const [keywords, setKeywords] = useState(keywordsIniciales);
  const [region, setRegion] = useState("");
  const [pais, setPais] = useState("");
  const [plataformaOrigen, setPlataformaOrigen] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [resultados, setResultados] = useState<OfertaResultado[] | null>(null);

  const keywordsActivas = useMemo(() => keywords.filter((k) => k.activa), [keywords]);
  const hayKeywordsActivas = keywordsActivas.length > 0;
  const [generandoKeywords, setGenerandoKeywords] = useState(!hayKeywordsActivas);
  const [errorGeneracion, setErrorGeneracion] = useState<string | null>(null);

  // Sin la nube de keywords a la vista, la única forma de terminar con al menos una activa es que
  // esta página la genere sola al entrar (antes dependía de que el usuario tocara el botón
  // "Generar keywords" del panel que ahora vive en /ofertas/keywords).
  useEffect(() => {
    if (hayKeywordsActivas) return;
    let cancelado = false;
    (async () => {
      const respuesta = await fetch("/api/ofertas/keywords/generar", { method: "POST" });
      const cuerpo = await respuesta.json();
      if (cancelado) return;
      if (!respuesta.ok) {
        setErrorGeneracion(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudieron generar las keywords.");
      } else {
        setKeywords(cuerpo as KeywordBusqueda[]);
      }
      setGenerandoKeywords(false);
    })();
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function buscar() {
    setBuscando(true);
    setErrorBusqueda(null);

    const query = new URLSearchParams();
    if (region) query.set("region", region);
    if (pais) query.set("pais", pais);
    if (plataformaOrigen) query.set("plataformaOrigen", plataformaOrigen);

    const respuesta = await fetch(`/api/ofertas/buscar?${query.toString()}`);
    const cuerpo = await respuesta.json();
    setBuscando(false);

    if (!respuesta.ok) {
      setErrorBusqueda(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo buscar. Intentá de nuevo.");
      return;
    }
    setResultados(cuerpo as OfertaResultado[]);
  }

  // La box de keywords tiene que quedar exactamente tan alta como la columna de filtros (pedido
  // puntual del usuario, 26/08/2026) — con CSS grid solo, si el contenido de la derecha (las
  // keywords) es intrínsecamente más alto que la izquierda, la fila entera crece para acomodarlo
  // (stretch no "achica" nada, solo iguala hacia arriba) y el resultado es lo opuesto de lo pedido.
  // Por eso se mide la altura real de la columna izquierda con ResizeObserver y se la aplica como
  // altura fija a la derecha — recién ahí "overflow-hidden" tiene una altura externa contra la cual
  // recortar, así que entran tantas keywords como el espacio permita.
  //
  // Bug real encontrado en la verificación con datos de un usuario real (26/08/2026): la columna de
  // la izquierda necesita `self-start` en su className. Sin eso, al ser un ítem de grid con
  // `align-items: stretch` (default), su propia altura renderizada YA viene estirada a la altura de
  // la fila — que en el primer render (antes de que el ResizeObserver corrija nada) está inflada
  // por el contenido sin recortar de la derecha. Medirla en ese estado devuelve la altura "inflada"
  // de la derecha disfrazada de altura de la izquierda, un bucle que nunca converge a la altura real
  // del contenido de filtros. `self-start` saca a la izquierda del stretch: se dimensiona por su
  // propio contenido sin importar cuán alta sea la fila, así el ResizeObserver mide la altura real.
  const refColumnaFiltros = useRef<HTMLDivElement>(null);
  const [alturaColumnaFiltros, setAlturaColumnaFiltros] = useState<number>();

  useEffect(() => {
    const elemento = refColumnaFiltros.current;
    if (!elemento) return;
    const observer = new ResizeObserver((entradas) => {
      const entrada = entradas[0];
      if (entrada) setAlturaColumnaFiltros(entrada.contentRect.height);
    });
    observer.observe(elemento);
    return () => observer.disconnect();
  }, []);

  const soloUnaPlataforma = plataformaOrigen !== "";

  const recomendados = useMemo(
    () => (resultados ? ordenarPorScore(resultados).slice(0, MAXIMO_POR_SECCION) : []),
    [resultados]
  );

  const porPlataforma = useMemo(() => {
    if (!resultados) return [];
    return ORDEN_PLATAFORMAS_AGRUPADO.map((valor) => ({
      valor,
      etiqueta: ETIQUETAS_PLATAFORMA[valor],
      ofertas: ordenarPorScore(resultados.filter((o) => o.plataformaOrigen === valor)).slice(0, MAXIMO_POR_SECCION),
    })).filter((grupo) => grupo.ofertas.length > 0);
  }, [resultados]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.3fr)]">
        <div ref={refColumnaFiltros} className="self-start space-y-4">
          {generandoKeywords ? (
            <div className="space-y-2 rounded-lg border border-border bg-white p-4 text-sm text-slate-soft shadow-sm">
              <p>Preparando tu búsqueda…</p>
              {errorGeneracion && <p className="text-red-600">{errorGeneracion}</p>}
            </div>
          ) : (
            <div className="space-y-3 rounded-lg border border-border bg-white p-4 shadow-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink">Región</label>
                  <select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full">
                    {REGIONES.map((r) => (
                      <option key={r.valor} value={r.valor}>{r.etiqueta}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink">País</label>
                  <input value={pais} onChange={(e) => setPais(e.target.value)} placeholder="Ej: AR" className="w-full" />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink">Plataforma</label>
                  <select value={plataformaOrigen} onChange={(e) => setPlataformaOrigen(e.target.value)} className="w-full">
                    {PLATAFORMAS.map((p) => (
                      <option key={p.valor} value={p.valor}>{p.etiqueta}</option>
                    ))}
                  </select>
                </div>
              </div>

              {errorBusqueda && <p className="text-sm text-red-600">{errorBusqueda}</p>}

              <button
                onClick={buscar}
                disabled={!hayKeywordsActivas || buscando}
                className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
              >
                {buscando ? "Buscando..." : "Buscar"}
              </button>
            </div>
          )}

          {resultados === null && (
            <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
              Elegí tus filtros y hacé click en &quot;Buscar&quot; para ver resultados.
            </p>
          )}
        </div>

        <div aria-hidden className="hidden bg-border lg:block" />

        <div
          className="flex flex-col gap-3 overflow-hidden rounded-lg border border-border bg-white p-4 shadow-sm"
          style={alturaColumnaFiltros ? { height: alturaColumnaFiltros } : undefined}
        >
          <p className="shrink-0 text-sm text-slate">
            Por dentro, el sistema arma esta búsqueda con palabras clave derivadas de tu perfil de
            marca personal. Podés agregar las tuyas si querés, aunque probablemente funcione mejor
            si dejás que se generen solas.
          </p>

          {keywordsActivas.length > 0 && (
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-soft">
                Tus keywords activas ({keywordsActivas.length})
              </p>
              <div className="mt-2 flex flex-wrap content-start gap-2">
                {keywordsActivas.map((k) => (
                  <span
                    key={k.id}
                    className="rounded-full bg-primary-tint px-3 py-1 text-xs font-medium text-primary"
                  >
                    {k.keyword}
                  </span>
                ))}
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent"
              />
            </div>
          )}

          <Link
            href="/ofertas/keywords"
            className="mt-auto inline-block shrink-0 text-sm font-medium text-primary hover:underline"
          >
            Ver más y agregar manual →
          </Link>
        </div>
      </div>

      {resultados !== null && (
        <div className="space-y-6 border-t border-border pt-8">
          {soloUnaPlataforma && (
            <p className="rounded-md bg-amber-tint px-3 py-2 text-xs text-amber">
              Cobertura parcial: este filtro solo puede mostrar lo que las fuentes agregadoras
              lograron identificar como originado en esa plataforma — no es una búsqueda
              exhaustiva dentro de ella.
            </p>
          )}

          {resultados.length === 0 ? (
            <p className="text-sm text-shell-muted">Sin resultados para estos filtros.</p>
          ) : soloUnaPlataforma ? (
            <>
              <h2 className="text-lg font-semibold text-shell-ink">Resultados ({resultados.length})</h2>
              <div className="space-y-3">
                {ordenarPorScore(resultados).map((oferta) => (
                  <TarjetaOferta key={oferta.id} oferta={oferta} />
                ))}
              </div>
            </>
          ) : (
            <>
              {recomendados.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-lg font-semibold text-shell-ink">Recomendados</h2>
                  <div className="space-y-3">
                    {recomendados.map((oferta) => (
                      <TarjetaOferta key={oferta.id} oferta={oferta} />
                    ))}
                  </div>
                </div>
              )}

              {porPlataforma.map((grupo) => (
                <div key={grupo.valor} className="space-y-3">
                  <h2 className="text-lg font-semibold text-shell-ink">{grupo.etiqueta}</h2>
                  <div className="space-y-3">
                    {grupo.ofertas.map((oferta) => (
                      <TarjetaOferta key={oferta.id} oferta={oferta} />
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
