"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AuditoriaRespuesta } from "@/lib/tipos";

const PLATAFORMAS = [
  { valor: "linkedin", etiqueta: "LinkedIn" },
  { valor: "getonboard", etiqueta: "Get on Board" },
  { valor: "torre", etiqueta: "Torre.ai" },
  { valor: "otro", etiqueta: "Otro" },
];

// Campos sugeridos por plataforma — para LinkedIn existe research real sobre el orden de
// impacto (documentacion/RESEARCH.md sección 4); para el resto se usan campos genéricos de
// cualquier perfil profesional (SPEC.md sección 7.1).
const CAMPOS_POR_PLATAFORMA: Record<string, { valor: string; etiqueta: string }[]> = {
  linkedin: [
    { valor: "headline", etiqueta: "Headline" },
    { valor: "foto", etiqueta: "Foto de perfil" },
    { valor: "banner", etiqueta: "Banner" },
    { valor: "about", etiqueta: "About" },
    { valor: "experiencia", etiqueta: "Experiencia" },
    { valor: "skills", etiqueta: "Skills" },
    { valor: "featured", etiqueta: "Featured" },
    { valor: "recomendaciones", etiqueta: "Recomendaciones" },
  ],
  default: [
    { valor: "foto", etiqueta: "Foto de perfil" },
    { valor: "titular_resumen", etiqueta: "Titular / resumen" },
    { valor: "experiencia", etiqueta: "Experiencia" },
    { valor: "skills", etiqueta: "Skills / tags" },
    { valor: "portfolio_links", etiqueta: "Portfolio / links" },
  ],
};

export default function FormularioAuditoria() {
  const router = useRouter();
  const [plataforma, setPlataforma] = useState("linkedin");
  const [campo, setCampo] = useState("headline");
  const [contenidoActual, setContenidoActual] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<AuditoriaRespuesta | null>(null);

  const camposDisponibles = CAMPOS_POR_PLATAFORMA[plataforma] ?? CAMPOS_POR_PLATAFORMA.default;

  function cambiarPlataforma(nuevaPlataforma: string) {
    setPlataforma(nuevaPlataforma);
    const campos = CAMPOS_POR_PLATAFORMA[nuevaPlataforma] ?? CAMPOS_POR_PLATAFORMA.default;
    setCampo(campos[0].valor);
  }

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setResultado(null);
    setEnviando(true);

    const respuesta = await fetch("/api/auditor/perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plataforma, campo, contenidoActual }),
    });

    const cuerpo = await respuesta.json();
    setEnviando(false);

    if (!respuesta.ok) {
      setError(
        typeof cuerpo?.error === "string"
          ? cuerpo.error
          : "No se pudo evaluar este campo. Intentá de nuevo."
      );
      return;
    }

    setResultado(cuerpo as AuditoriaRespuesta);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={enviar} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700">Plataforma</label>
            <select
              value={plataforma}
              onChange={(e) => cambiarPlataforma(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            >
              {PLATAFORMAS.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.etiqueta}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700">Campo</label>
            <select
              value={campo}
              onChange={(e) => setCampo(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            >
              {camposDisponibles.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.etiqueta}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700">
            Contenido actual de este campo
          </label>
          <p className="text-xs text-neutral-500">
            Pegá lo que tenés hoy en ese campo — cuanto más fiel a lo real, mejor la sugerencia.
          </p>
          <textarea
            value={contenidoActual}
            onChange={(e) => setContenidoActual(e.target.value)}
            rows={5}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {enviando ? "Evaluando..." : "Evaluar campo"}
        </button>
      </form>

      {resultado && (
        <div
          className={`rounded-lg border p-5 ${
            resultado.estado === "ok" ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"
          }`}
        >
          <p className="text-sm font-semibold text-neutral-900">
            {resultado.estado === "ok" ? "✓ Está bien así" : "Ajuste sugerido"}
          </p>
          {resultado.comentario && <p className="mt-1 text-sm text-neutral-700">{resultado.comentario}</p>}
          {resultado.sugerencia && (
            <div className="mt-3 rounded-md border border-neutral-200 bg-white p-3">
              <p className="text-xs font-medium text-neutral-500">Sugerencia lista para pegar</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-900">{resultado.sugerencia}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
