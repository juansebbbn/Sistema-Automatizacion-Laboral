import Link from "next/link";
import type { Empresa } from "@/lib/tipos";

function formatearFecha(fecha: string | null): string {
  if (!fecha) return "—";
  return new Date(fecha).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function TablaEmpresas({ empresas }: { empresas: Empresa[] }) {
  if (empresas.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
        Todavía no cargaste ninguna empresa — investigá una con IA o cargala a mano desde
        &quot;Nueva empresa&quot;.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-canvas text-left text-xs font-medium uppercase tracking-wide text-slate-soft">
            <th className="px-4 py-3">Razón social</th>
            <th className="px-4 py-3">Rubro</th>
            <th className="px-4 py-3">Ubicación</th>
            <th className="px-4 py-3">Último research</th>
            <th className="px-4 py-3">Actualizada</th>
          </tr>
        </thead>
        <tbody>
          {empresas.map((empresa) => (
            <tr key={empresa.id} className="border-b border-border last:border-0 hover:bg-primary-tint">
              <td className="px-4 py-3 font-medium text-ink">
                <Link href={`/empresas/${empresa.id}`} className="hover:underline">
                  {empresa.razonSocial}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate">{empresa.rubro ?? "—"}</td>
              <td className="px-4 py-3 text-slate">{empresa.ubicacion ?? "—"}</td>
              <td className="px-4 py-3 text-slate">{formatearFecha(empresa.fechaUltimoResearch)}</td>
              <td className="px-4 py-3 text-slate">{formatearFecha(empresa.actualizadoEn)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
