import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import GestorKeywords from "@/components/ofertas/GestorKeywords";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_OFERTAS } from "@/lib/navegacion-secciones";
import type { KeywordBusqueda } from "@/lib/tipos";

// Refactor de /ofertas (pedido puntual del usuario): el manejo de keywords se mudó a su propia
// página — el buscador principal solo muestra una mini explicación del motor con un link acá.
export default async function PaginaKeywords() {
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
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Keywords de búsqueda</h1>
              <p className="mt-1 text-shell-muted">
                El sistema arma la búsqueda internamente con estas palabras clave, derivadas de tu
                perfil de marca personal.
              </p>
            </div>

            <GestorKeywords keywordsIniciales={keywords} />
          </div>
        </main>
      </div>
    </>
  );
}
