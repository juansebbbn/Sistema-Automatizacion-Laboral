"use client";

import { useState } from "react";
import type { AnalisisOferta } from "@/lib/tipos";

// Análisis de una oferta puntual por link o texto pegado (documentacion/SPEC.md sección 9.6) —
// para links de LinkedIn el backend rechaza el fetch y pide el texto pegado en su lugar.
export default function FormularioAnalisis() {
  const [modo, setModo] = useState<"texto" | "url">("texto");
  const [valor, setValor] = useState("");
  const [analizando, setAnalizando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<AnalisisOferta | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);

  async function analizar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setResultado(null);
    setGuardada(false);
    setAnalizando(true);

    const respuesta = await fetch("/api/ofertas/analizar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(modo === "texto" ? { texto: valor, url: null } : { texto: null, url: valor }),
    });
    const cuerpo = await respuesta.json();
    setAnalizando(false);

    if (!respuesta.ok) {
      setError(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo analizar la oferta.");
      return;
    }
    setResultado(cuerpo as AnalisisOferta);
  }

  async function guardarComoCandidatura() {
    if (!resultado) return;
    setGuardando(true);
    const respuesta = await fetch("/api/candidaturas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        empresa: "Completar",
        puesto: "Completar",
        scoreCompatibilidad: resultado.scoreCompatibilidad,
        tipoContacto: resultado.tipoContacto,
        valorContacto: resultado.valorContacto,
        recomendacionContacto: resultado.recomendacionContacto,
      }),
    });
    setGuardando(false);
    if (respuesta.ok) setGuardada(true);
  }

  return (
    <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-neutral-900">Analizar una oferta puntual</h2>
      <form onSubmit={analizar} className="space-y-3">
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setModo("texto")}
            className={`rounded-full px-3 py-1 ${modo === "texto" ? "bg-neutral-900 text-white" : "border border-neutral-300 text-neutral-600"}`}
          >
            Pegar texto
          </button>
          <button
            type="button"
            onClick={() => setModo("url")}
            className={`rounded-full px-3 py-1 ${modo === "url" ? "bg-neutral-900 text-white" : "border border-neutral-300 text-neutral-600"}`}
          >
            Pegar link (no LinkedIn)
          </button>
        </div>

        {modo === "texto" ? (
          <textarea
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            rows={5}
            placeholder="Pegá el texto completo de la oferta..."
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        ) : (
          <input
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={analizando || valor.trim() === ""}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {analizando ? "Analizando..." : "Analizar"}
        </button>
      </form>

      {resultado && (
        <div className="space-y-2 rounded-md border border-neutral-200 bg-neutral-50 p-3">
          <p className="text-sm font-medium text-neutral-900">
            Score de compatibilidad: {resultado.scoreCompatibilidad}
          </p>
          <div>
            <p className="text-xs font-medium text-neutral-500">Mensaje sugerido al reclutador</p>
            <p className="whitespace-pre-wrap text-sm text-neutral-800">{resultado.mensajeReclutador}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Cómo contactar</p>
            <p className="text-sm text-neutral-800">
              {resultado.tipoContacto}
              {resultado.valorContacto && ` — ${resultado.valorContacto}`}
            </p>
            <p className="text-xs text-neutral-600">{resultado.recomendacionContacto}</p>
          </div>
          <button
            onClick={guardarComoCandidatura}
            disabled={guardando || guardada}
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            {guardada ? "Guardada ✓" : guardando ? "Guardando..." : "Guardar como candidatura"}
          </button>
        </div>
      )}
    </div>
  );
}
