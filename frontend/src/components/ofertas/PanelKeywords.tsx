"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { KeywordBusqueda } from "@/lib/tipos";

// El usuario nunca escribe keywords a mano (documentacion/SPEC.md sección 9.2) — acá solo puede
// ver las que el sistema derivó de su perfil y pedir que las regenere.
export default function PanelKeywords({ keywords }: { keywords: KeywordBusqueda[] }) {
  const router = useRouter();
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activas = keywords.filter((k) => k.activa);

  async function generar() {
    setGenerando(true);
    setError(null);
    const respuesta = await fetch("/api/ofertas/keywords/generar", { method: "POST" });
    const cuerpo = await respuesta.json();
    setGenerando(false);
    if (!respuesta.ok) {
      setError(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudieron generar las keywords.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-900">Keywords de búsqueda ({activas.length} activas)</h2>
        <button
          onClick={generar}
          disabled={generando}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-50"
        >
          {generando ? "Generando..." : activas.length === 0 ? "Generar keywords" : "Regenerar"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {activas.length === 0 ? (
        <p className="mt-2 text-sm text-neutral-400">
          Todavía no hay keywords — generalas a partir de tu perfil de marca personal.
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {activas.map((k) => (
            <span key={k.id} className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700">
              {k.keyword}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
