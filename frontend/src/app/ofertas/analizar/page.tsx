import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioAnalisis from "@/components/ofertas/FormularioAnalisis";
import { ENLACES_OFERTAS } from "@/lib/navegacion-secciones";

// Análisis de una oferta puntual, movido a su propia ruta (CAMBIOS.md, 21/08/2026) — antes vivía
// al final de /ofertas, ahora se accede desde la barra lateral. Sin un link de "volver"
// (CAMBIOS.md, 21/08/2026) — se navega con la barra.
export default function PaginaAnalizarOferta() {
  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_OFERTAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Analizar una oferta puntual</h1>
              <p className="mt-2 text-shell-muted">
                Pegá el texto completo o un link (no LinkedIn) de una oferta que encontraste por tu
                cuenta, y recibí un score de compatibilidad, un mensaje sugerido para el reclutador y
                una recomendación de a quién contactar.
              </p>
            </div>

            <FormularioAnalisis />
          </div>
        </main>
      </div>
    </>
  );
}
