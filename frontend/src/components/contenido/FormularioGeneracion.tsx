"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CampoCheckboxGroup, CampoTextoLargo } from "@/components/CamposFormulario";
import PanelYoutube from "./PanelYoutube";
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
      {/* Pantalla dividida horizontalmente (CAMBIOS.md, 21/08/2026): izquierda arma/edita el
          tema (con o sin YouTube), derecha elige formato(s), cura imágenes de referencia y
          dispara la generación. Misma línea divisoria que /ofertas (CAMBIOS.md, 21/08/2026). */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
        <div className="space-y-4">
          <PanelYoutube onPromptGenerado={setTema} />
          <div className="rounded-lg border border-border bg-white p-5 shadow-sm">
            <CampoTextoLargo
              etiqueta="Tema del posteo"
              valor={tema}
              onCambio={setTema}
              placeholder="Ej: por qué elegí especializarme en arquitectura backend"
              ayuda="Se completa solo si usás el video de YouTube de arriba, o escribilo/editalo vos directamente."
              filas={5}
            />
          </div>
        </div>

        <div aria-hidden className="hidden bg-border lg:block" />

        <div className="space-y-4 border-t border-border pt-6 lg:border-t-0 lg:pt-0">
          <form onSubmit={generar} className="space-y-4 rounded-lg border border-border bg-white p-6 shadow-sm">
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
              className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
            >
              {generando ? "Generando... (puede tardar unos segundos por formato)" : "Generar contenido"}
            </button>
          </form>
        </div>
      </div>

      {resultados && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-ink">Resultado de esta generación</h3>
          {resultados.map((posteo) => (
            <TarjetaPosteo key={posteo.id} posteo={posteo} />
          ))}
        </div>
      )}
    </div>
  );
}
