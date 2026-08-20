"use client";

import { useState } from "react";
import type { ConceptoTeorico } from "@/lib/tipos";

// Cada concepto se muestra con su resumen y, al expandir, el contenido extendido junto con las
// referencias bibliográficas relacionadas (documentacion/SPEC.md sección 11.3).
export default function TarjetaConcepto({ concepto }: { concepto: ConceptoTeorico }) {
  const [expandido, setExpandido] = useState(false);

  return (
    <article className="rounded-lg border border-border bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-ink">{concepto.titulo}</h3>
      <p className="mt-1 text-sm text-slate">{concepto.resumen}</p>

      {(concepto.contenidoExtendido || concepto.bibliografia.length > 0) && (
        <button
          onClick={() => setExpandido((v) => !v)}
          className="mt-3 text-sm font-medium text-primary underline underline-offset-2"
        >
          {expandido ? "Ver menos" : "Ver más"}
        </button>
      )}

      {expandido && (
        <div className="mt-4 space-y-4 border-t border-neutral-100 pt-4">
          {concepto.contenidoExtendido && (
            <p className="text-sm leading-relaxed text-ink">{concepto.contenidoExtendido}</p>
          )}

          {concepto.bibliografia.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-soft">
                Bibliografía relacionada
              </h4>
              <ul className="mt-2 space-y-2">
                {concepto.bibliografia.map((ref) => (
                  <li key={ref.id} className="text-sm text-ink">
                    <span className="font-medium">{ref.titulo}</span>
                    {ref.autor && <span className="text-slate-soft"> — {ref.autor}</span>}
                    {ref.anio && <span className="text-slate-soft"> ({ref.anio})</span>}
                    {ref.descripcionBreve && (
                      <p className="text-xs text-slate-soft">{ref.descripcionBreve}</p>
                    )}
                    {ref.url && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary underline"
                      >
                        Ver fuente
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
