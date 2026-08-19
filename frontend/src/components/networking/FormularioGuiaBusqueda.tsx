"use client";

import { useState } from "react";

// Guía de búsqueda asistida para contactos nuevos (documentacion/SPEC.md sección 10.1, punto 5)
// — el sistema solo sugiere qué escribir en la barra de búsqueda de LinkedIn, nunca busca por su
// cuenta (principio rector, SPEC.md sección 1).
export default function FormularioGuiaBusqueda() {
  const [contexto, setContexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  async function generar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setResultado(null);
    setEnviando(true);

    const respuesta = await fetch("/api/networking/guia-busqueda", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contexto }),
    });
    const cuerpo = await respuesta.json();
    setEnviando(false);

    if (!respuesta.ok) {
      setError(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo generar la guía.");
      return;
    }
    setResultado(cuerpo.texto as string);
  }

  return (
    <form onSubmit={generar} className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div>
        <label className="block text-sm font-medium text-neutral-700">
          ¿A quién querés encontrar en LinkedIn?
        </label>
        <p className="text-xs text-neutral-500">
          Ej: &quot;reclutadores de Mercado Libre&quot;, &quot;gente en roles de Staff Engineer en fintechs de LATAM&quot;.
        </p>
        <input
          value={contexto}
          onChange={(e) => setContexto(e.target.value)}
          className="mt-2 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {resultado && (
        <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3">
          <p className="whitespace-pre-wrap text-sm text-neutral-800">{resultado}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={enviando || contexto.trim() === ""}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {enviando ? "Generando..." : "Sugerir términos de búsqueda"}
      </button>
    </form>
  );
}
