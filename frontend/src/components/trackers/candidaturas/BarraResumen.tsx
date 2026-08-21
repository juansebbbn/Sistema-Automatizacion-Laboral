import type { ResumenCandidaturas } from "@/lib/tipos";

// "Quiero ver de un vistazo cuántas candidaturas activas tengo y mi tasa de respuesta/avance"
// (CAMBIOS.md, 20/08/2026, tracker 2) — barra de stats arriba del tablero/tabla.
export default function BarraResumen({ resumen }: { resumen: ResumenCandidaturas }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-soft">Total</p>
        <p className="mt-1 font-data text-2xl font-semibold text-ink">{resumen.total}</p>
      </div>
      <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-soft">Activas</p>
        <p className="mt-1 font-data text-2xl font-semibold text-candidaturas">{resumen.activas}</p>
      </div>
      <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-soft">Tasa de avance</p>
        <p className="mt-1 font-data text-2xl font-semibold text-ink">{resumen.tasaAvancePorcentaje}%</p>
      </div>
    </div>
  );
}
