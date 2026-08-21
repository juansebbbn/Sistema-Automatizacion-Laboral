import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import TarjetaPosteo from "@/components/contenido/TarjetaPosteo";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTENIDO } from "@/lib/navegacion-secciones";
import type { PosteoGenerado } from "@/lib/tipos";

// Historial completo del generador de contenido, movido a su propia ruta (CAMBIOS.md, 21/08/2026)
// — antes vivía inline debajo del formulario en /contenido. Se navega con la barra lateral, sin
// un link de "volver" (CAMBIOS.md, 21/08/2026).
export default async function PaginaHistorialContenido() {
  const token = await obtenerTokenSesion();
  let historial: PosteoGenerado[];
  try {
    historial = await llamarApi<PosteoGenerado[]>("/api/contenido/historial", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTENIDO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-6">
            <h1 className="text-2xl font-semibold text-ink">Historial de contenido</h1>

            {historial.length === 0 ? (
              <p className="text-sm text-slate-soft">Todavía no generaste contenido.</p>
            ) : (
              <div className="space-y-3">
                {historial.map((posteo) => (
                  <TarjetaPosteo key={posteo.id} posteo={posteo} />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
