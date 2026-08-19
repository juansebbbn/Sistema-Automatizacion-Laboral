"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PosteoGenerado } from "@/lib/tipos";

const ESTILOS_ESTADO: Record<string, string> = {
  generado: "bg-neutral-100 text-neutral-700",
  usado: "bg-green-100 text-green-800",
  descartado: "bg-neutral-100 text-neutral-400 line-through decoration-1",
};

// Tarjeta de un resultado generado, con los botones de feedback que alimentan la biblioteca de
// ejemplos cuando se marca "usado" (documentacion/SPEC.md sección 8.1, punto 4).
export default function TarjetaPosteo({ posteo }: { posteo: PosteoGenerado }) {
  const router = useRouter();
  const [actualizando, setActualizando] = useState(false);
  const [estadoActual, setEstadoActual] = useState(posteo.estado);

  async function marcarComo(nuevoEstado: "usado" | "descartado") {
    setActualizando(true);
    const respuesta = await fetch(`/api/contenido/${posteo.id}/estado`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    });
    setActualizando(false);
    if (respuesta.ok) {
      setEstadoActual(nuevoEstado);
      router.refresh();
    }
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          {posteo.formato.replace(/_/g, " ")}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTILOS_ESTADO[estadoActual]}`}>
          {estadoActual}
        </span>
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm text-neutral-900">{posteo.contenidoGenerado}</p>

      {posteo.guiaVisualGenerada && (
        <div className="mt-3 rounded-md border border-neutral-200 bg-neutral-50 p-3">
          <p className="text-xs font-medium text-neutral-500">Guía visual</p>
          <p className="mt-1 text-sm text-neutral-700">{posteo.guiaVisualGenerada}</p>
        </div>
      )}

      {!posteo.pasoAutocritica && (
        <p className="mt-2 text-xs text-amber-600">
          Necesitó una regeneración para pasar la revisión de calidad.
        </p>
      )}

      {estadoActual === "generado" && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => marcarComo("usado")}
            disabled={actualizando}
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            Me gustó / lo usé
          </button>
          <button
            onClick={() => marcarComo("descartado")}
            disabled={actualizando}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-50"
          >
            Descartar
          </button>
        </div>
      )}
    </div>
  );
}
