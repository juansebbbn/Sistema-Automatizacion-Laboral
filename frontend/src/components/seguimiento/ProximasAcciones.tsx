"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { AccionPendiente } from "@/lib/tipos";

const ETIQUETA_MODULO: Record<AccionPendiente["modulo"], string> = {
  candidaturas: "Candidaturas",
  contenido: "Contenido",
  contactos: "Contactos",
  empresas: "Empresas",
};

// Agenda combinada de "Seguimiento" (CAMBIOS.md, 27/08/2026) — mismo patrón que
// AgendaContenido.tsx (lista ordenada por fecha + sección aparte "sin fecha", en vez de una grilla
// de calendario mensual) pero juntando las 4 fuentes del tracker en un solo listado.
export default function ProximasAcciones({ acciones }: { acciones: AccionPendiente[] }) {
  const { conFecha, sinFecha } = useMemo(() => {
    const conFecha = acciones
      .filter((a) => a.fecha)
      .sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""));
    const sinFecha = acciones.filter((a) => !a.fecha);
    return { conFecha, sinFecha };
  }, [acciones]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {conFecha.map((accion) => (
          <Link
            key={`${accion.modulo}-${accion.id}`}
            href={accion.href}
            className="flex items-center gap-4 rounded-lg border border-border bg-white p-3 shadow-sm hover:border-primary"
          >
            <span className="w-24 shrink-0 font-data text-xs text-slate-soft">{accion.fecha}</span>
            <span className="grow text-sm font-medium text-ink">{accion.descripcion}</span>
            <span className="shrink-0 rounded-full bg-primary-tint px-2 py-0.5 text-xs text-primary">
              {ETIQUETA_MODULO[accion.modulo]}
            </span>
          </Link>
        ))}
        {conFecha.length === 0 && (
          <p className="rounded-lg border border-dashed border-border bg-white p-6 text-center text-sm text-slate-soft">
            No hay próximas acciones con fecha todavía.
          </p>
        )}
      </div>

      {sinFecha.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-shell-muted">Sin fecha</h3>
          {sinFecha.map((accion) => (
            <Link
              key={`${accion.modulo}-${accion.id}`}
              href={accion.href}
              className="flex items-center gap-4 rounded-lg border border-border bg-white p-3 shadow-sm hover:border-primary"
            >
              <span className="grow text-sm font-medium text-ink">{accion.descripcion}</span>
              <span className="shrink-0 rounded-full bg-primary-tint px-2 py-0.5 text-xs text-primary">
                {ETIQUETA_MODULO[accion.modulo]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
