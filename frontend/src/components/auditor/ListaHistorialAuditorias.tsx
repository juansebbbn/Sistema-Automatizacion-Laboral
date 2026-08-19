import type { AuditoriaRespuesta } from "@/lib/tipos";

function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });
}

// Cada auditoría es una fila de historial, nunca se pisa la anterior (documentacion/SPEC.md
// sección 7.3) — acá se listan todas, más reciente primero, para ver cómo fue mejorando el perfil.
export default function ListaHistorialAuditorias({ historial }: { historial: AuditoriaRespuesta[] }) {
  if (historial.length === 0) {
    return <p className="text-sm text-neutral-400">Todavía no evaluaste ningún campo.</p>;
  }

  return (
    <ul className="space-y-3">
      {historial.map((auditoria) => (
        <li key={auditoria.id} className="rounded-lg border border-neutral-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>
              {auditoria.plataforma} · {auditoria.campo}
            </span>
            <span>{formatearFecha(auditoria.fechaAuditoria)}</span>
          </div>
          <p
            className={`mt-1 text-sm font-medium ${
              auditoria.estado === "ok" ? "text-green-700" : "text-amber-700"
            }`}
          >
            {auditoria.estado === "ok" ? "Estaba bien" : "Ajuste sugerido"}
          </p>
          {auditoria.comentario && <p className="mt-1 text-sm text-neutral-600">{auditoria.comentario}</p>}
        </li>
      ))}
    </ul>
  );
}
