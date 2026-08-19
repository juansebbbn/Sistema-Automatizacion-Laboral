"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CampoCheckboxGroup, CampoTextoLargo } from "@/components/CamposFormulario";
import TarjetaPosteo from "./TarjetaPosteo";
import type { FormatoInfo, PosteoGenerado } from "@/lib/tipos";

export default function FormularioGeneracion({ formatos }: { formatos: FormatoInfo[] }) {
  const router = useRouter();
  const [tema, setTema] = useState("");
  const [formatosElegidos, setFormatosElegidos] = useState<string[]>([]);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultados, setResultados] = useState<PosteoGenerado[] | null>(null);

  const opcionesFormato = formatos.map((f) => ({ valor: f.valor, etiqueta: f.etiqueta }));

  async function generar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setResultados(null);
    setGenerando(true);

    const respuesta = await fetch("/api/contenido/generar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tema, formatos: formatosElegidos }),
    });

    const cuerpo = await respuesta.json();
    setGenerando(false);

    if (!respuesta.ok) {
      setError(
        typeof cuerpo?.error === "string"
          ? cuerpo.error
          : "No se pudo generar el contenido. Intentá de nuevo."
      );
      return;
    }

    setResultados(cuerpo as PosteoGenerado[]);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={generar} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <CampoTextoLargo
          etiqueta="Tema del posteo"
          valor={tema}
          onCambio={setTema}
          placeholder="Ej: por qué elegí especializarme en arquitectura backend"
          filas={2}
        />
        <CampoCheckboxGroup
          etiqueta="Formato(s) — marcá uno o más para comparar"
          seleccionados={formatosElegidos}
          onCambio={setFormatosElegidos}
          opciones={opcionesFormato}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={generando || tema.trim() === "" || formatosElegidos.length === 0}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {generando ? "Generando... (puede tardar unos segundos por formato)" : "Generar contenido"}
        </button>
      </form>

      {resultados && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-neutral-900">Resultado de esta generación</h3>
          {resultados.map((posteo) => (
            <TarjetaPosteo key={posteo.id} posteo={posteo} />
          ))}
        </div>
      )}
    </div>
  );
}
