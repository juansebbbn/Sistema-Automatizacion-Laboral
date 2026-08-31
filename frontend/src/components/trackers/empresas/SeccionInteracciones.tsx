"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ContactoEmpresa, InteraccionEmpresa, TipoInteraccionEmpresa } from "@/lib/tipos";

const TIPOS: { valor: TipoInteraccionEmpresa; etiqueta: string }[] = [
  { valor: "LLAMADA", etiqueta: "Llamada" },
  { valor: "EMAIL", etiqueta: "Email" },
  { valor: "REUNION", etiqueta: "Reunión" },
  { valor: "NOTA", etiqueta: "Nota" },
];

function formatearFecha(fecha: string): string {
  return new Date(fecha).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

interface Props {
  empresaId: string;
  interacciones: InteraccionEmpresa[];
  contactos: ContactoEmpresa[];
}

/** Timeline de interacciones — ya viene ordenado por fecha descendente desde el backend. */
export default function SeccionInteracciones({ empresaId, interacciones, contactos }: Props) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setGuardando(true);

    const formulario = new FormData(evento.currentTarget);
    const datos = {
      contactoId: String(formulario.get("contactoId") ?? "") || null,
      tipo: String(formulario.get("tipo") ?? "NOTA"),
      resumen: String(formulario.get("resumen") ?? "").trim(),
      proximoPaso: String(formulario.get("proximoPaso") ?? "") || null,
      fechaProximoPaso: String(formulario.get("fechaProximoPaso") ?? "") || null,
    };

    const respuesta = await fetch(`/api/empresas/${empresaId}/interacciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setError("No se pudo agregar la interacción.");
      return;
    }
    (evento.target as HTMLFormElement).reset();
    setAbierto(false);
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Interacciones ({interacciones.length})</h2>
        {!abierto && (
          <button type="button" onClick={() => setAbierto(true)} className="text-xs font-medium text-primary hover:underline">
            + Nueva interacción
          </button>
        )}
      </div>

      {abierto && (
        <form onSubmit={crear} className="space-y-3 rounded-md border border-border p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Tipo *</label>
              <select name="tipo" defaultValue="NOTA" className="w-full">
                {TIPOS.map((t) => (
                  <option key={t.valor} value={t.valor}>
                    {t.etiqueta}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Contacto asociado</label>
              <select name="contactoId" defaultValue="" className="w-full">
                <option value="">Sin contacto asociado</option>
                {contactos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-medium text-ink">Resumen *</label>
              <textarea name="resumen" required rows={2} className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Próximo paso</label>
              <input name="proximoPaso" className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Fecha próximo paso</label>
              <input type="date" name="fechaProximoPaso" className="w-full" />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={guardando}
              className="rounded-md bg-success px-3 py-1.5 text-xs font-medium text-white hover:bg-success-dark disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar interacción"}
            </button>
            <button type="button" onClick={() => setAbierto(false)} className="text-xs text-slate-soft hover:text-primary">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {interacciones.length === 0 ? (
        <p className="text-sm text-slate-soft">Todavía no hay interacciones registradas.</p>
      ) : (
        <ul className="space-y-3 border-l-2 border-border pl-4">
          {interacciones.map((interaccion) => (
            <li key={interaccion.id} className="relative text-sm">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" aria-hidden />
              <p className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary-tint px-2 py-0.5 text-[10px] font-medium uppercase text-primary">
                  {TIPOS.find((t) => t.valor === interaccion.tipo)?.etiqueta ?? interaccion.tipo}
                </span>
                <span className="text-xs text-slate-soft">{formatearFecha(interaccion.fecha)}</span>
                {interaccion.contactoNombre && <span className="text-xs text-slate-soft">· {interaccion.contactoNombre}</span>}
              </p>
              <p className="mt-1 text-ink">{interaccion.resumen}</p>
              {interaccion.proximoPaso && (
                <p className="mt-0.5 text-xs text-slate">
                  Próximo paso: {interaccion.proximoPaso}
                  {interaccion.fechaProximoPaso && ` (${formatearFecha(interaccion.fechaProximoPaso)})`}
                </p>
              )}
              <p className="mt-0.5 text-xs text-slate-soft">Registrado por {interaccion.responsable}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
