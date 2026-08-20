import Link from "next/link";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import type { ContactoNetworking } from "@/lib/tipos";

const TONO_PRIORIDAD: Record<string, "success" | "warning" | "neutral"> = {
  alta: "success",
  media: "warning",
  baja: "neutral",
  sin_evaluar: "neutral",
};

export default function TablaContactos({ contactos }: { contactos: ContactoNetworking[] }) {
  if (contactos.length === 0) {
    return <p className="text-sm text-slate-soft">Todavía no importaste contactos.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border-2 border-primary bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-neutral-50 text-xs uppercase text-slate-soft">
          <tr>
            <th className="px-4 py-2">Nombre</th>
            <th className="px-4 py-2">Empresa</th>
            <th className="px-4 py-2">Posición</th>
            <th className="px-4 py-2">Score</th>
            <th className="px-4 py-2">Prioridad</th>
            <th className="px-4 py-2">Estado</th>
          </tr>
        </thead>
        <tbody>
          {contactos.map((contacto) => (
            <tr key={contacto.id} className="border-b border-neutral-100 last:border-0 hover:bg-primary-tint/40">
              <td className="px-4 py-2">
                <Link href={`/networking/${contacto.id}`} className="flex items-center gap-3 font-medium text-primary hover:underline">
                  <Avatar nombre={contacto.nombre} apellido={contacto.apellido} tamano="sm" />
                  {contacto.nombre} {contacto.apellido ?? ""}
                </Link>
              </td>
              <td className="px-4 py-2 text-slate">{contacto.empresaActual ?? "—"}</td>
              <td className="px-4 py-2 text-slate">{contacto.posicionActual ?? "—"}</td>
              <td className="px-4 py-2 font-data tabular-nums text-slate">{contacto.scoreAlineacion ?? "—"}</td>
              <td className="px-4 py-2">
                <Badge tono={TONO_PRIORIDAD[contacto.nivelPrioridad]}>{contacto.nivelPrioridad}</Badge>
              </td>
              <td className="px-4 py-2 text-slate">{contacto.estadoRelacion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
