"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Contacto } from "@/lib/tipos";
import { ETAPAS_CONTACTO } from "./constantes";

// Vista tabla filtrable por etapa y ordenable por próxima acción (CAMBIOS.md, 20/08/2026, tracker 1).
export default function TablaContactos({ contactos }: { contactos: Contacto[] }) {
  const [filtroEtapa, setFiltroEtapa] = useState("");
  const [orden, setOrden] = useState<"asc" | "desc">("asc");

  const filas = useMemo(() => {
    const filtradas = filtroEtapa ? contactos.filter((c) => c.etapa === filtroEtapa) : contactos;
    return [...filtradas].sort((a, b) => {
      const fechaA = a.proximaAccionFecha ?? "9999-99-99";
      const fechaB = b.proximaAccionFecha ?? "9999-99-99";
      return orden === "asc" ? fechaA.localeCompare(fechaB) : fechaB.localeCompare(fechaA);
    });
  }, [contactos, filtroEtapa, orden]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <select value={filtroEtapa} onChange={(e) => setFiltroEtapa(e.target.value)} className="text-sm">
          <option value="">Todas las etapas</option>
          {ETAPAS_CONTACTO.map((e) => (
            <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
          ))}
        </select>
        <button
          onClick={() => setOrden(orden === "asc" ? "desc" : "asc")}
          className="rounded-md border border-border bg-white px-3 py-1.5 text-xs text-slate hover:bg-primary-tint"
        >
          Próxima acción {orden === "asc" ? "↑" : "↓"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <th className="px-3 py-2">Nombre</th>
              <th className="px-3 py-2">Empresa</th>
              <th className="px-3 py-2">Etapa</th>
              <th className="px-3 py-2">Próxima acción</th>
              <th className="px-3 py-2">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((contacto) => (
              <tr key={contacto.id} className="border-b border-border last:border-0 hover:bg-primary-tint/40">
                <td className="px-3 py-2">
                  <Link href={`/networking/tracker/${contacto.id}`} className="font-medium text-ink hover:text-primary">
                    {contacto.nombre}
                  </Link>
                </td>
                <td className="px-3 py-2 text-slate">{contacto.empresa ?? "—"}</td>
                <td className="px-3 py-2 text-slate">
                  {ETAPAS_CONTACTO.find((e) => e.valor === contacto.etapa)?.etiqueta ?? contacto.etapa}
                </td>
                <td className="px-3 py-2 text-slate">{contacto.proximaAccion ?? "—"}</td>
                <td className="px-3 py-2 font-data text-slate-soft">{contacto.proximaAccionFecha ?? "—"}</td>
              </tr>
            ))}
            {filas.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-soft">Sin contactos para este filtro.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
