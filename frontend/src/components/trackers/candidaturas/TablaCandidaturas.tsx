"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Candidatura } from "@/lib/tipos";
import { ETAPAS_CANDIDATURA } from "./constantes";

export default function TablaCandidaturas({ candidaturas }: { candidaturas: Candidatura[] }) {
  const [filtroEtapa, setFiltroEtapa] = useState("");
  const [orden, setOrden] = useState<"asc" | "desc">("asc");

  const filas = useMemo(() => {
    const filtradas = filtroEtapa ? candidaturas.filter((c) => c.etapa === filtroEtapa) : candidaturas;
    return [...filtradas].sort((a, b) => {
      const fechaA = a.proximaAccionFecha ?? "9999-99-99";
      const fechaB = b.proximaAccionFecha ?? "9999-99-99";
      return orden === "asc" ? fechaA.localeCompare(fechaB) : fechaB.localeCompare(fechaA);
    });
  }, [candidaturas, filtroEtapa, orden]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <select value={filtroEtapa} onChange={(e) => setFiltroEtapa(e.target.value)} className="text-sm">
          <option value="">Todas las etapas</option>
          {ETAPAS_CANDIDATURA.map((e) => (
            <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
          ))}
        </select>
        <button
          onClick={() => setOrden(orden === "asc" ? "desc" : "asc")}
          className="rounded-md border border-border bg-white px-3 py-1.5 text-xs text-slate hover:bg-candidaturas-tint"
        >
          Próxima acción {orden === "asc" ? "↑" : "↓"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <th className="px-3 py-2">Empresa</th>
              <th className="px-3 py-2">Puesto</th>
              <th className="px-3 py-2">Etapa</th>
              <th className="px-3 py-2">Próxima acción</th>
              <th className="px-3 py-2">Fecha</th>
              <th className="px-3 py-2">Salario</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((candidatura) => (
              <tr key={candidatura.id} className="border-b border-border last:border-0 hover:bg-candidaturas-tint/40">
                <td className="px-3 py-2 text-slate">{candidatura.empresa}</td>
                <td className="px-3 py-2">
                  <Link href={`/ofertas/candidaturas/${candidatura.id}`} className="font-medium text-ink hover:text-candidaturas">
                    {candidatura.puesto}
                  </Link>
                </td>
                <td className="px-3 py-2 text-slate">
                  {ETAPAS_CANDIDATURA.find((e) => e.valor === candidatura.etapa)?.etiqueta ?? candidatura.etapa}
                </td>
                <td className="px-3 py-2 text-slate">{candidatura.proximaAccion ?? "—"}</td>
                <td className="px-3 py-2 font-data text-slate-soft">{candidatura.proximaAccionFecha ?? "—"}</td>
                <td className="px-3 py-2 text-slate">{candidatura.salarioRango ?? "—"}</td>
              </tr>
            ))}
            {filas.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-slate-soft">Sin candidaturas para este filtro.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
