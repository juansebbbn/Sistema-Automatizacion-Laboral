import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioGeneracion from "@/components/contenido/FormularioGeneracion";
import TarjetaPosteo from "@/components/contenido/TarjetaPosteo";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { FormatoInfo, PosteoGenerado } from "@/lib/tipos";

// Generador de contenido (documentacion/SPEC.md sección 8). Formatos e historial se traen
// server-side (mismo patrón que el resto de los módulos); el formulario, al generar o marcar un
// posteo, llama a router.refresh() para que esta página vuelva a traer el historial actualizado.
export default async function PaginaContenido() {
  const token = await obtenerTokenSesion();
  let formatos: FormatoInfo[];
  let historial: PosteoGenerado[];
  try {
    [formatos, historial] = await Promise.all([
      llamarApi<FormatoInfo[]>("/api/contenido/formatos", { token }),
      llamarApi<PosteoGenerado[]>("/api/contenido/historial", { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-2xl space-y-10 px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Generador de contenido</h1>
          <p className="mt-2 text-neutral-600">
            Elegí el tema y uno o más formatos — cada resultado pasa por un chequeo de calidad
            antes de mostrarse. Marcá los que usaste como &quot;me gustó&quot; para que el
            sistema aprenda de tu contenido real con el tiempo.
          </p>
        </div>

        <FormularioGeneracion formatos={formatos} />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-900">Historial</h2>
          {historial.length === 0 ? (
            <p className="text-sm text-neutral-400">Todavía no generaste contenido.</p>
          ) : (
            <div className="space-y-3">
              {historial.map((posteo) => (
                <TarjetaPosteo key={posteo.id} posteo={posteo} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
