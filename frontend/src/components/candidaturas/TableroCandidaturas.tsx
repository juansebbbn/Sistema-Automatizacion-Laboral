import Link from "next/link";
import type { Candidatura } from "@/lib/tipos";

const ESTADOS: { valor: string; etiqueta: string }[] = [
  { valor: "guardada", etiqueta: "Guardada" },
  { valor: "postulado", etiqueta: "Postulado" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "entrevista", etiqueta: "Entrevista" },
  { valor: "oferta_recibida", etiqueta: "Oferta recibida" },
  { valor: "rechazado", etiqueta: "Rechazado" },
  { valor: "retirado", etiqueta: "Retirado" },
  { valor: "aceptado", etiqueta: "Aceptado" },
];

// Tablero tipo kanban por estado (documentacion/SPEC.md sección 9.7, "vista sugerida").
export default function TableroCandidaturas({ candidaturas }: { candidaturas: Candidatura[] }) {
  if (candidaturas.length === 0) {
    return <p className="text-sm text-slate-soft">Todavía no guardaste ninguna candidatura.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 overflow-x-auto sm:grid-cols-2 lg:grid-cols-4">
      {ESTADOS.map((estado) => {
        const delEstado = candidaturas.filter((c) => c.estado === estado.valor);
        if (delEstado.length === 0) return null;

        return (
          <div key={estado.valor} className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-soft">
              {estado.etiqueta} ({delEstado.length})
            </h3>
            <div className="space-y-2">
              {delEstado.map((c) => (
                <Link
                  key={c.id}
                  href={`/ofertas/candidaturas/${c.id}`}
                  className="block rounded-lg border border-border bg-white p-3 shadow-sm transition-colors hover:border-primary/40 hover:shadow-md"
                >
                  <p className="text-sm font-medium text-ink">{c.puesto}</p>
                  <p className="text-xs text-slate">{c.empresa}</p>
                  {c.scoreCompatibilidad != null && (
                    <p className="mt-1 font-data text-xs tabular-nums text-slate-soft">Score: {c.scoreCompatibilidad}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
