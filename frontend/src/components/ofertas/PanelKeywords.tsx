"use client";

import { useState } from "react";
import type { KeywordBusqueda } from "@/lib/tipos";

interface Props {
  keywords: KeywordBusqueda[];
  onGenerar: () => Promise<string | null>;
  onAgregarManual: (keyword: string) => Promise<string | null>;
  onEliminarManual: (id: string) => Promise<void>;
}

// Keywords de búsqueda: las que el sistema deriva del perfil (documentacion/SPEC.md sección 9.2,
// "el usuario nunca las escribe a mano" — eso sigue así, sin toggle manual sobre estas) más las
// propias que el usuario puede agregar a mano (CAMBIOS.md, 21/08/2026). El estado real de la
// lista vive en el componente padre (PanelBusquedaOfertas) porque el botón "Buscar" depende de
// si hay al menos una activa — acá solo se maneja el estado de UI de cada acción puntual.
export default function PanelKeywords({ keywords, onGenerar, onAgregarManual, onEliminarManual }: Props) {
  const [generando, setGenerando] = useState(false);
  const [agregando, setAgregando] = useState(false);
  const [nuevaKeyword, setNuevaKeyword] = useState("");
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activas = keywords.filter((k) => k.activa);
  const activasIa = activas.filter((k) => k.origen !== "manual");
  const activasManuales = activas.filter((k) => k.origen === "manual");

  async function generar() {
    setGenerando(true);
    setError(await onGenerar());
    setGenerando(false);
  }

  async function agregarManual(evento: React.FormEvent) {
    evento.preventDefault();
    if (nuevaKeyword.trim() === "") return;
    setAgregando(true);
    const errorResultado = await onAgregarManual(nuevaKeyword.trim());
    setAgregando(false);
    setError(errorResultado);
    if (!errorResultado) setNuevaKeyword("");
  }

  async function eliminarManual(id: string) {
    setEliminandoId(id);
    await onEliminarManual(id);
    setEliminandoId(null);
  }

  return (
    <div className="rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Keywords de búsqueda ({activas.length} activas)</h2>
        <button
          onClick={generar}
          disabled={generando}
          className="rounded-md border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary-tint disabled:opacity-50"
        >
          {generando ? "Generando..." : activasIa.length === 0 ? "Generar keywords" : "Regenerar"}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {activasIa.length === 0 ? (
        <p className="mt-2 text-sm text-slate-soft">
          Todavía no hay keywords generadas — generalas a partir de tu perfil de marca personal.
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {activasIa.map((k) => (
            <span key={k.id} className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-ink">
              {k.keyword}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 border-t border-border pt-4">
        <p className="text-xs font-medium text-ink">Tus keywords propias</p>
        <p className="mt-1 text-xs text-slate-soft">
          Agregar keywords a mano es opcional — el sistema suele encontrar mejores resultados
          dejando que se generen solas a partir de tu perfil.
        </p>
        {activasManuales.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {activasManuales.map((k) => (
              <span
                key={k.id}
                className="flex items-center gap-1.5 rounded-full bg-primary-tint px-2 py-0.5 text-xs text-primary"
              >
                {k.keyword}
                <button
                  type="button"
                  onClick={() => eliminarManual(k.id)}
                  disabled={eliminandoId === k.id}
                  aria-label={`Eliminar ${k.keyword}`}
                  className="text-primary hover:text-primary-dark disabled:opacity-50"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        <form onSubmit={agregarManual} className="mt-2 flex gap-2">
          <input
            value={nuevaKeyword}
            onChange={(e) => setNuevaKeyword(e.target.value)}
            placeholder="Ej: ingeniero de datos senior"
            className="min-w-0 flex-1 text-sm"
          />
          <button
            type="submit"
            disabled={agregando || nuevaKeyword.trim() === ""}
            className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-ink hover:bg-primary-tint disabled:opacity-50"
          >
            {agregando ? "Agregando..." : "+ Agregar"}
          </button>
        </form>
      </div>
    </div>
  );
}
