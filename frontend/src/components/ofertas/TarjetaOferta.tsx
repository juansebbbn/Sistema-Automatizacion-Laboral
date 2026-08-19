"use client";

import { useState } from "react";
import type { OfertaResultado } from "@/lib/tipos";

export default function TarjetaOferta({ oferta }: { oferta: OfertaResultado }) {
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);

  async function guardarComoCandidatura() {
    setGuardando(true);
    const respuesta = await fetch("/api/candidaturas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        empresa: oferta.empresa ?? "Empresa sin nombre",
        puesto: oferta.puesto ?? "Puesto sin nombre",
        plataformaOrigen: oferta.plataformaOrigen,
        urlOferta: oferta.urlOferta,
        modalidad: oferta.modalidad,
        pais: oferta.pais,
        region: oferta.region,
        rangoSalarial: oferta.rangoSalarial,
        scoreCompatibilidad: oferta.scoreCompatibilidad,
      }),
    });
    setGuardando(false);
    if (respuesta.ok) setGuardada(true);
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-neutral-900">{oferta.puesto ?? "Puesto sin especificar"}</p>
          <p className="text-sm text-neutral-600">{oferta.empresa ?? "Empresa sin especificar"}</p>
          <p className="mt-1 text-xs text-neutral-500">
            {oferta.plataformaOrigen && <span className="capitalize">{oferta.plataformaOrigen}</span>}
            {oferta.modalidad && ` · ${oferta.modalidad}`}
            {oferta.pais && ` · ${oferta.pais}`}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700">
          {oferta.scoreCompatibilidad}
        </span>
      </div>

      {oferta.descripcion && (
        <p className="mt-2 line-clamp-3 text-sm text-neutral-600">{oferta.descripcion}</p>
      )}

      <div className="mt-3 flex items-center gap-3">
        {oferta.urlOferta && (
          <a href={oferta.urlOferta} target="_blank" rel="noreferrer" className="text-xs text-neutral-900 underline">
            Ver oferta original
          </a>
        )}
        <button
          onClick={guardarComoCandidatura}
          disabled={guardando || guardada}
          className="rounded-md bg-neutral-900 px-3 py-1 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {guardada ? "Guardada ✓" : guardando ? "Guardando..." : "Guardar como candidatura"}
        </button>
      </div>
    </div>
  );
}
