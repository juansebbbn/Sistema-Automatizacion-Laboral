"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ItemContenido } from "@/lib/tipos";
import TableroKanban from "@/components/trackers/TableroKanban";
import { ESTADOS_CONTENIDO } from "./constantes";

export default function TableroContenido({ items }: { items: ItemContenido[] }) {
  const router = useRouter();
  const [moviendo, setMoviendo] = useState<string | null>(null);

  async function moverEstado(id: string, estado: string) {
    setMoviendo(id);
    await fetch(`/api/trackers/contenido/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    setMoviendo(null);
    router.refresh();
  }

  return (
    <TableroKanban
      columnas={ESTADOS_CONTENIDO}
      items={items}
      obtenerId={(i) => i.id}
      obtenerEtapa={(i) => i.estado}
      renderCard={(item) => (
        <div className="space-y-2 rounded-lg border border-border bg-white p-3 shadow-sm">
          <Link href={`/seguimiento/contenido/${item.id}`} className="block text-sm font-medium text-ink hover:text-contenido">
            {item.titulo}
          </Link>
          <p className="text-xs text-slate-soft">
            {item.plataforma && <span className="capitalize">{item.plataforma}</span>}
            {item.formato && ` · ${item.formato}`}
          </p>
          {(item.fechaProgramada || item.fechaPublicada) && (
            <p className="text-xs text-slate-soft">{item.fechaPublicada ?? item.fechaProgramada}</p>
          )}
          <select
            value={item.estado}
            disabled={moviendo === item.id}
            onChange={(e) => moverEstado(item.id, e.target.value)}
            className="w-full text-xs"
          >
            {ESTADOS_CONTENIDO.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
      )}
    />
  );
}
