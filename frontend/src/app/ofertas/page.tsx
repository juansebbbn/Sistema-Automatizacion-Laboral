import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import PanelBusquedaOfertas from "@/components/ofertas/PanelBusquedaOfertas";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_OFERTAS } from "@/lib/navegacion-secciones";
import type { KeywordBusqueda } from "@/lib/tipos";

// Ofertas (documentacion/SPEC.md sección 9). Pantalla dividida en dos (CAMBIOS.md, 21/08/2026):
// izquierda arma la búsqueda, derecha muestra resultados — ver PanelBusquedaOfertas. El análisis
// de una oferta puntual pasó a /ofertas/analizar, y la búsqueda ya no se dispara sola al entrar.
// Los botones a otras páginas pasaron a una barra lateral (CAMBIOS.md, 21/08/2026).
export default async function PaginaOfertas() {
  const token = await obtenerTokenSesion();
  let keywords: KeywordBusqueda[];
  try {
    keywords = await llamarApi<KeywordBusqueda[]>("/api/ofertas/keywords", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_OFERTAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-7xl space-y-8">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Ofertas</h1>
              <p className="mt-1 text-slate">
                Rankeadas según tu perfil de marca personal — sin mostrar de qué fuente técnica
                vino cada una. Hasta 10 resultados por búsqueda.
              </p>
            </div>

            <PanelBusquedaOfertas keywordsIniciales={keywords} />
          </div>
        </main>
      </div>
    </>
  );
}
