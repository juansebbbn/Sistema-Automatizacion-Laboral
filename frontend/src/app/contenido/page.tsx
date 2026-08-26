import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioGeneracion from "@/components/contenido/FormularioGeneracion";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTENIDO } from "@/lib/navegacion-secciones";
import type { FormatoInfo } from "@/lib/tipos";

// Generador de contenido (documentacion/SPEC.md sección 8). El historial completo pasó a
// /contenido/historial (CAMBIOS.md, 21/08/2026) — acá solo queda el flujo de generación. Los
// botones a otras páginas de la sección pasaron a una barra lateral (CAMBIOS.md, 21/08/2026).
export default async function PaginaContenido() {
  const token = await obtenerTokenSesion();
  let formatos: FormatoInfo[];
  try {
    formatos = await llamarApi<FormatoInfo[]>("/api/contenido/formatos", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTENIDO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-10">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Generador de contenido</h1>
              <p className="mt-2 text-shell-muted">
                Elegí el tema (o pegá un video de YouTube para sugerirlo) y uno o más formatos —
                cada resultado pasa por un chequeo de calidad antes de mostrarse. Marcá los que
                usaste como &quot;me gustó&quot; para que el sistema aprenda de tu contenido real
                con el tiempo.
              </p>
            </div>

            <FormularioGeneracion formatos={formatos} />
          </div>
        </main>
      </div>
    </>
  );
}
