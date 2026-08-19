import Link from "next/link";
import type { ContactoNetworking } from "@/lib/tipos";

const ESTILOS_PRIORIDAD: Record<string, string> = {
  alta: "bg-green-100 text-green-800",
  media: "bg-amber-100 text-amber-800",
  baja: "bg-neutral-100 text-neutral-500",
  sin_evaluar: "bg-neutral-100 text-neutral-400",
};

export default function TablaContactos({ contactos }: { contactos: ContactoNetworking[] }) {
  if (contactos.length === 0) {
    return <p className="text-sm text-neutral-400">Todavía no importaste contactos.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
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
            <tr key={contacto.id} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50">
              <td className="px-4 py-2">
                <Link href={`/networking/${contacto.id}`} className="font-medium text-neutral-900 hover:underline">
                  {contacto.nombre} {contacto.apellido ?? ""}
                </Link>
              </td>
              <td className="px-4 py-2 text-neutral-600">{contacto.empresaActual ?? "—"}</td>
              <td className="px-4 py-2 text-neutral-600">{contacto.posicionActual ?? "—"}</td>
              <td className="px-4 py-2 text-neutral-600">{contacto.scoreAlineacion ?? "—"}</td>
              <td className="px-4 py-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTILOS_PRIORIDAD[contacto.nivelPrioridad]}`}>
                  {contacto.nivelPrioridad}
                </span>
              </td>
              <td className="px-4 py-2 text-neutral-600">{contacto.estadoRelacion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
