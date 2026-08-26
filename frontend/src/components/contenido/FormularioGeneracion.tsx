"use client";

import { useEffect, useRef, useState } from "react";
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

  // Misma técnica que PanelBusquedaOfertas.tsx (pedido puntual del usuario, 26/08/2026): con CSS
  // grid solo, si el form de formatos es intrínsecamente más alto que YouTube+Tema, la fila entera
  // crece para acomodarlo (stretch iguala hacia arriba, nunca achica) — el resultado sería el form
  // de la derecha imponiendo su altura en vez de igualarse a la izquierda. Se mide la columna
  // izquierda real y se la aplica como altura fija a la derecha.
  //
  // Bug real encontrado con datos reales (26/08/2026): la columna izquierda necesita `self-start`.
  // Sin eso, al ser un ítem de grid con `align-items: stretch` (default), su propia altura
  // renderizada ya viene estirada a la altura de la fila — inflada, en el primer render, por el
  // contenido sin recortar de la derecha. Medirla así devuelve la altura de la derecha disfrazada
  // de altura de la izquierda (nunca converge a la altura real de YouTube+Tema). `self-start` saca
  // a la izquierda del stretch para que el ResizeObserver mida su altura real.
  const refColumnaTema = useRef<HTMLDivElement>(null);
  const [alturaColumnaTema, setAlturaColumnaTema] = useState<number>();

  useEffect(() => {
    const elemento = refColumnaTema.current;
    if (!elemento) return;
    const observer = new ResizeObserver((entradas) => {
      const entrada = entradas[0];
      if (entrada) setAlturaColumnaTema(entrada.contentRect.height);
    });
    observer.observe(elemento);
    return () => observer.disconnect();
  }, []);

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
    <div className="space-y-8">
      {/* Pantalla dividida horizontalmente (CAMBIOS.md, 21/08/2026): izquierda arma/edita el
          tema (con o sin YouTube), derecha elige formato(s), cura imágenes de referencia y
          dispara la generación. Misma línea divisoria que /ofertas (CAMBIOS.md, 21/08/2026).
          El box de formatos usa "h-full" (pedido del usuario, 26/08/2026) para igualar la altura
          de los dos boxes de la izquierda juntos — CSS grid ya estira la columna por default
          (align-items: stretch), "h-full" hace que el <form> visible ocupe esa altura estirada. */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
        <div ref={refColumnaTema} className="self-start space-y-4">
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

        <div className="border-t border-border pt-6 lg:border-t-0 lg:pt-0">
          <form
            onSubmit={generar}
            className="flex flex-col space-y-4 overflow-hidden rounded-lg border border-border bg-white p-6 shadow-sm"
            style={alturaColumnaTema ? { height: alturaColumnaTema } : undefined}
          >
            <div className="min-h-0 flex-1 overflow-y-auto">
              <CampoCheckboxGroup
                etiqueta="Formato(s) — marcá uno o más para comparar"
                seleccionados={formatosElegidos}
                onCambio={setFormatosElegidos}
                opciones={opcionesFormato}
                classNameContenedor="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3"
                classNameOpcion="flex h-14 items-center justify-center rounded-md border border-neutral-300 px-2 text-center text-xs font-medium leading-snug has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30"
              />
            </div>

            {error && <p className="shrink-0 text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={generando || tema.trim() === "" || formatosElegidos.length === 0}
              className="mt-auto w-full shrink-0 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
            >
              {generando ? "Generando... (puede tardar unos segundos por formato)" : "Generar contenido"}
            </button>
          </form>
        </div>
      </div>

      {/* Pedido del usuario, 26/08/2026: sección fija (no solo mientras hay resultados) con el
          contenido generado — texto a la izquierda, imagen a la derecha (el sistema todavía no
          genera imágenes, así que esa columna es un aviso, no una función real). */}
      <div className="border-t border-border pt-8">
        <h2 className="text-lg font-semibold text-shell-ink">Contenido generado</h2>
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
          <div className="h-full rounded-lg border border-border bg-white p-6">
            {resultados && resultados.length > 0 ? (
              <div className="space-y-3">
                {resultados.map((posteo) => (
                  <TarjetaPosteo key={posteo.id} posteo={posteo} />
                ))}
              </div>
            ) : (
              <p className="flex h-full items-center justify-center text-center text-sm text-slate-soft">
                Todavía no generaste contenido en esta sesión.
              </p>
            )}
          </div>

          <div aria-hidden className="hidden bg-border lg:block" />

          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
            El sistema va a poder generar imágenes acá — todavía no está implementado.
          </div>
        </div>
      </div>
    </div>
  );
}
