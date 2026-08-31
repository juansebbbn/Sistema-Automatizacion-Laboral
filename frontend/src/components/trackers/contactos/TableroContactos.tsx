"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Contacto } from "@/lib/tipos";
import TableroKanban from "@/components/trackers/TableroKanban";
import { ETAPAS_CONTACTO } from "./constantes";

export default function TableroContactos({ contactos }: { contactos: Contacto[] }) {
  const router = useRouter();
  const [moviendo, setMoviendo] = useState<string | null>(null);

  async function moverEtapa(id: string, etapa: string) {
    setMoviendo(id);
    await fetch(`/api/trackers/contactos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ etapa }),
    });
    setMoviendo(null);
    router.refresh();
  }

  return (
    <TableroKanban
      columnas={ETAPAS_CONTACTO}
      items={contactos}
      obtenerId={(c) => c.id}
      obtenerEtapa={(c) => c.etapa}
      renderCard={(contacto) => (
        <div className="space-y-2 rounded-lg border border-border bg-white p-3 shadow-sm">
          <Link href={`/seguimiento/contactos/${contacto.id}`} className="block text-sm font-medium text-ink hover:text-primary">
            {contacto.nombre}
          </Link>
          {contacto.empresa && <p className="text-xs text-slate">{contacto.empresa}</p>}
          {contacto.proximaAccion && (
            <p className="text-xs text-slate-soft">
              {contacto.proximaAccion}
              {contacto.proximaAccionFecha && ` · ${contacto.proximaAccionFecha}`}
            </p>
          )}
          <select
            value={contacto.etapa}
            disabled={moviendo === contacto.id}
            onChange={(e) => moverEtapa(contacto.id, e.target.value)}
            className="w-full text-xs"
          >
            {ETAPAS_CONTACTO.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
      )}
    />
  );
}
