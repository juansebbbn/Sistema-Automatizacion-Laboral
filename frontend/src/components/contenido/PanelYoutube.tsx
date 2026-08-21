"use client";

import { useState } from "react";
import type { PromptYoutubeRespuesta } from "@/lib/tipos";

// Columna izquierda del generador (CAMBIOS.md, 21/08/2026): pegar un link de YouTube arma un
// prompt de tema para la columna derecha — sugerido, no obligatorio, el usuario sigue pudiendo
// escribir o editar el tema a mano en el campo de abajo.
export default function PanelYoutube({ onPromptGenerado }: { onPromptGenerado: (prompt: string) => void }) {
  const [url, setUrl] = useState("");
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<PromptYoutubeRespuesta | null>(null);

  async function obtenerPrompt(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setGenerando(true);

    const respuesta = await fetch("/api/contenido/youtube/prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const cuerpo = await respuesta.json();
    setGenerando(false);

    if (!respuesta.ok) {
      setError(
        typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo obtener el prompt de ese video."
      );
      return;
    }

    setResultado(cuerpo as PromptYoutubeRespuesta);
    onPromptGenerado(cuerpo.prompt);
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-ink">
        Obtener prompt sobre el tema desde un video de YouTube (sugerido)
      </h2>
      <form onSubmit={obtenerPrompt} className="flex flex-wrap gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="min-w-0 flex-1"
        />
        <button
          type="submit"
          disabled={generando || url.trim() === ""}
          className="shrink-0 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {generando ? "Analizando..." : "Obtener prompt"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {resultado && (
        <p className="text-xs text-slate-soft">
          Generado{" "}
          {resultado.fuente === "transcripcion"
            ? "desde la transcripción"
            : "solo desde título y descripción (sin subtítulos disponibles — puede ser menos preciso)"}{" "}
          de &quot;{resultado.tituloVideo}&quot;. Podés editarlo abajo antes de generar.
        </p>
      )}
    </div>
  );
}
