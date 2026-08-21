"use client";

import { useState } from "react";
import PanelKeywords from "./PanelKeywords";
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

const PLATAFORMAS = [
  { valor: "", etiqueta: "Todas" },
  { valor: "linkedin", etiqueta: "LinkedIn" },
  { valor: "getonboard", etiqueta: "Get on Board" },
  { valor: "torre", etiqueta: "Torre.ai" },
  { valor: "indeed", etiqueta: "Indeed" },
  { valor: "glassdoor", etiqueta: "Glassdoor" },
  { valor: "arbeitnow", etiqueta: "Arbeitnow" },
  { valor: "remoteok", etiqueta: "RemoteOK" },
  { valor: "otras", etiqueta: "Otras" },
];

const RESULTADOS_POR_PAGINA = 5;

// Pantalla dividida en dos (CAMBIOS.md, 21/08/2026): izquierda arma la búsqueda (keywords +
// filtros + botón final), derecha muestra los resultados paginados. Antes la búsqueda se
// disparaba sola al cargar la página (vía searchParams); ahora es una acción explícita del
// usuario, habilitada solo cuando hay al menos una keyword activa.
export default function PanelBusquedaOfertas({ keywordsIniciales }: { keywordsIniciales: KeywordBusqueda[] }) {
  const [keywords, setKeywords] = useState(keywordsIniciales);
  const [region, setRegion] = useState("");
  const [pais, setPais] = useState("");
  const [plataformaOrigen, setPlataformaOrigen] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [resultados, setResultados] = useState<OfertaResultado[] | null>(null);
  const [pagina, setPagina] = useState(1);

  const hayKeywordsActivas = keywords.some((k) => k.activa);

  async function generarKeywords(): Promise<string | null> {
    const respuesta = await fetch("/api/ofertas/keywords/generar", { method: "POST" });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) {
      return typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudieron generar las keywords.";
    }
    setKeywords(cuerpo as KeywordBusqueda[]);
    return null;
  }

  async function agregarKeywordManual(keyword: string): Promise<string | null> {
    const respuesta = await fetch("/api/ofertas/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword }),
    });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) {
      return typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo agregar la keyword.";
    }
    setKeywords(cuerpo as KeywordBusqueda[]);
    return null;
  }

  async function eliminarKeywordManual(id: string) {
    const respuesta = await fetch(`/api/ofertas/keywords/${id}`, { method: "DELETE" });
    if (respuesta.ok) {
      setKeywords((actual) => actual.filter((k) => k.id !== id));
    }
  }

  async function buscar() {
    setBuscando(true);
    setErrorBusqueda(null);
    setPagina(1);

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

  const soloUnaPlataforma = plataformaOrigen !== "" && plataformaOrigen !== "otras";
  const totalPaginas = resultados ? Math.max(1, Math.ceil(resultados.length / RESULTADOS_POR_PAGINA)) : 1;
  const resultadosPagina = resultados
    ? resultados.slice((pagina - 1) * RESULTADOS_POR_PAGINA, pagina * RESULTADOS_POR_PAGINA)
    : [];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.3fr)]">
      <div className="space-y-4">
        <PanelKeywords
          keywords={keywords}
          onGenerar={generarKeywords}
          onAgregarManual={agregarKeywordManual}
          onEliminarManual={eliminarKeywordManual}
        />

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
          {!hayKeywordsActivas && (
            <p className="text-xs text-slate-soft">Generá o agregá al menos una keyword para poder buscar.</p>
          )}
        </div>
      </div>

      <div aria-hidden className="hidden bg-border lg:block" />

      <div className="space-y-3 border-t border-border pt-6 lg:border-t-0 lg:pt-0">
        {soloUnaPlataforma && (
          <p className="rounded-md bg-amber-tint px-3 py-2 text-xs text-amber">
            Cobertura parcial: este filtro solo puede mostrar lo que las fuentes agregadoras
            lograron identificar como originado en esa plataforma — no es una búsqueda
            exhaustiva dentro de ella (documentacion/RESEARCH.md sección 6.9).
          </p>
        )}

        {resultados === null ? (
          <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
            Elegí tus keywords y hacé click en &quot;Buscar&quot; para ver resultados.
          </p>
        ) : resultados.length === 0 ? (
          <p className="text-sm text-slate-soft">Sin resultados para estos filtros.</p>
        ) : (
          <>
            <h2 className="text-lg font-semibold text-ink">Resultados ({resultados.length})</h2>
            <div className="space-y-3">
              {resultadosPagina.map((oferta) => (
                <TarjetaOferta key={oferta.id} oferta={oferta} />
              ))}
            </div>
            {totalPaginas > 1 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setPagina((p) => Math.max(1, p - 1))}
                  disabled={pagina === 1}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-primary-tint disabled:opacity-50"
                >
                  ← Anterior
                </button>
                <span className="text-xs text-slate-soft">Página {pagina} de {totalPaginas}</span>
                <button
                  onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                  disabled={pagina === totalPaginas}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-primary-tint disabled:opacity-50"
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
