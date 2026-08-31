"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { ItemContenido } from "@/lib/tipos";
import { ESTADOS_CONTENIDO } from "./constantes";

// Vista tipo calendario editorial (CAMBIOS.md, 20/08/2026, tracker 3) — como agenda ordenada por
// fecha en vez de grilla de mes: con pocos ítems por usuario, una lista cronológica se lee más
// rápido que navegar mes a mes, y evita construir un componente de calendario completo.
export default function AgendaContenido({ items }: { items: ItemContenido[] }) {
  const { conFecha, sinFecha } = useMemo(() => {
    const conFecha = items
      .filter((i) => i.fechaProgramada || i.fechaPublicada)
      .sort((a, b) => (a.fechaPublicada ?? a.fechaProgramada ?? "").localeCompare(b.fechaPublicada ?? b.fechaProgramada ?? ""));
    const sinFecha = items.filter((i) => !i.fechaProgramada && !i.fechaPublicada);
    return { conFecha, sinFecha };
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {conFecha.map((item) => (
          <Link
            key={item.id}
            href={`/seguimiento/contenido/${item.id}`}
            className="flex items-center gap-4 rounded-lg border border-border bg-white p-3 shadow-sm hover:border-contenido"
          >
            <span className="w-24 shrink-0 font-data text-xs text-slate-soft">
              {item.fechaPublicada ?? item.fechaProgramada}
            </span>
            <span className="grow text-sm font-medium text-ink">{item.titulo}</span>
            <span className="shrink-0 rounded-full bg-contenido-tint px-2 py-0.5 text-xs text-contenido">
              {ESTADOS_CONTENIDO.find((e) => e.valor === item.estado)?.etiqueta ?? item.estado}
            </span>
          </Link>
        ))}
        {conFecha.length === 0 && (
          <p className="rounded-lg border border-dashed border-border bg-white p-6 text-center text-sm text-slate-soft">
            Sin fechas programadas todavía.
          </p>
        )}
      </div>

      {sinFecha.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-shell-muted">Sin fecha</h3>
          {sinFecha.map((item) => (
            <Link
              key={item.id}
              href={`/seguimiento/contenido/${item.id}`}
              className="flex items-center gap-4 rounded-lg border border-border bg-white p-3 shadow-sm hover:border-contenido"
            >
              <span className="grow text-sm font-medium text-ink">{item.titulo}</span>
              <span className="shrink-0 rounded-full bg-contenido-tint px-2 py-0.5 text-xs text-contenido">
                {ESTADOS_CONTENIDO.find((e) => e.valor === item.estado)?.etiqueta ?? item.estado}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
