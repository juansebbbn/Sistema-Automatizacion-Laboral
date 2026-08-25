"use client";

import { useEffect, useMemo, useState } from "react";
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

// Refactor de /ofertas (pedido puntual del usuario): se mantienen las dos columnas de siempre —
// izquierda arma la búsqueda (filtros + botón), derecha muestra una mini explicación del motor con
// link a /ofertas/keywords y, debajo, los resultados curados en dos secciones (Recomendados y por
// plataforma) en vez de una lista plana paginada. El manejo completo de keywords (nube de IA, alta
// manual) se mudó a su propia página — ver GestorKeywords.tsx / app/ofertas/keywords/page.tsx.
export default function PanelBusquedaOfertas({ keywordsIniciales }: { keywordsIniciales: KeywordBusqueda[] }) {
  const [keywords, setKeywords] = useState(keywordsIniciales);
  const [region, setRegion] = useState("");
  const [pais, setPais] = useState("");
  const [plataformaOrigen, setPlataformaOrigen] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [resultados, setResultados] = useState<OfertaResultado[] | null>(null);

  const hayKeywordsActivas = keywords.some((k) => k.activa);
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
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.3fr)]">
      <div className="space-y-4">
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
      </div>

      <div aria-hidden className="hidden bg-border lg:block" />

      <div className="space-y-6 border-t border-border pt-6 lg:border-t-0 lg:pt-0">
        <div className="space-y-2 rounded-lg border border-border bg-white p-4 shadow-sm">
          <p className="text-sm text-slate">
            Por dentro, el sistema arma esta búsqueda con palabras clave derivadas de tu perfil de
            marca personal. Podés agregar las tuyas si querés, aunque probablemente funcione mejor
            si dejás que se generen solas.
          </p>
          <Link href="/ofertas/keywords" className="inline-block text-sm font-medium text-primary hover:underline">
            Ver keywords →
          </Link>
        </div>

        {soloUnaPlataforma && (
          <p className="rounded-md bg-amber-tint px-3 py-2 text-xs text-amber">
            Cobertura parcial: este filtro solo puede mostrar lo que las fuentes agregadoras
            lograron identificar como originado en esa plataforma — no es una búsqueda
            exhaustiva dentro de ella.
          </p>
        )}

        {resultados === null ? (
          <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
            Elegí tus filtros y hacé click en &quot;Buscar&quot; para ver resultados.
          </p>
        ) : resultados.length === 0 ? (
          <p className="text-sm text-slate-soft">Sin resultados para estos filtros.</p>
        ) : soloUnaPlataforma ? (
          <>
            <h2 className="text-lg font-semibold text-ink">Resultados ({resultados.length})</h2>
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
                <h2 className="text-lg font-semibold text-ink">Recomendados</h2>
                <div className="space-y-3">
                  {recomendados.map((oferta) => (
                    <TarjetaOferta key={oferta.id} oferta={oferta} />
                  ))}
                </div>
              </div>
            )}

            {porPlataforma.map((grupo) => (
              <div key={grupo.valor} className="space-y-3">
                <h2 className="text-lg font-semibold text-ink">{grupo.etiqueta}</h2>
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
    </div>
  );
}
