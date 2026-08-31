"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Candidatura } from "@/lib/tipos";
import TableroKanban from "@/components/trackers/TableroKanban";
import { ETAPAS_CANDIDATURA } from "./constantes";

export default function TableroCandidaturas({ candidaturas }: { candidaturas: Candidatura[] }) {
  const router = useRouter();
  const [moviendo, setMoviendo] = useState<string | null>(null);

  async function moverEtapa(id: string, etapa: string) {
    setMoviendo(id);
    await fetch(`/api/trackers/candidaturas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ etapa }),
    });
    setMoviendo(null);
    router.refresh();
  }

  return (
    <TableroKanban
      columnas={ETAPAS_CANDIDATURA}
      items={candidaturas}
      obtenerId={(c) => c.id}
      obtenerEtapa={(c) => c.etapa}
      renderCard={(candidatura) => (
        <div className="space-y-2 rounded-lg border border-border bg-white p-3 shadow-sm">
          <Link href={`/seguimiento/candidaturas/${candidatura.id}`} className="block text-sm font-medium text-ink hover:text-candidaturas">
            {candidatura.puesto}
          </Link>
          <p className="text-xs text-slate">{candidatura.empresa}</p>
          {candidatura.proximaAccion && (
            <p className="text-xs text-slate-soft">
              {candidatura.proximaAccion}
              {candidatura.proximaAccionFecha && ` · ${candidatura.proximaAccionFecha}`}
            </p>
          )}
          <select
            value={candidatura.etapa}
            disabled={moviendo === candidatura.id}
            onChange={(e) => moverEtapa(candidatura.id, e.target.value)}
            className="w-full text-xs"
          >
            {ETAPAS_CANDIDATURA.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
      )}
    />
  );
}
