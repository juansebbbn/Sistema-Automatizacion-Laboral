import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import ToggleVista from "@/components/trackers/ToggleVista";
import BarraResumen from "@/components/trackers/candidaturas/BarraResumen";
import TableroCandidaturas from "@/components/trackers/candidaturas/TableroCandidaturas";
import TablaCandidaturas from "@/components/trackers/candidaturas/TablaCandidaturas";
import FormularioNuevaCandidatura from "@/components/trackers/candidaturas/FormularioNuevaCandidatura";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_OFERTAS } from "@/lib/navegacion-secciones";
import type { Candidatura, Contacto, ResumenCandidaturas } from "@/lib/tipos";

// Tracker de candidaturas, ahora parte de la sección Ofertas (CAMBIOS.md, 21/08/2026) — antes
// vivía bajo el hub genérico /trackers junto con los otros dos trackers.
export default async function PaginaCandidaturas({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string }>;
}) {
  const { vista } = await searchParams;
  const token = await obtenerTokenSesion();

  let candidaturas: Candidatura[];
  let resumen: ResumenCandidaturas;
  let contactos: Contacto[];
  try {
    [candidaturas, resumen, contactos] = await Promise.all([
      llamarApi<Candidatura[]>("/api/trackers/candidaturas", { token }),
      llamarApi<ResumenCandidaturas>("/api/trackers/candidaturas/resumen", { token }),
      llamarApi<Contacto[]>("/api/trackers/contactos", { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  const vistaActual = vista === "tablero" ? "tablero" : "tabla";

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_OFERTAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold text-shell-ink">Seguimiento de candidaturas laborales</h1>
              <ToggleVista
                base="/ofertas/candidaturas"
                vistaActual={vistaActual}
                opciones={[
                  { valor: "", etiqueta: "Tabla" },
                  { valor: "tablero", etiqueta: "Tablero" },
                ]}
              />
            </div>

            <BarraResumen resumen={resumen} />

            <FormularioNuevaCandidatura contactos={contactos} />

            {/* CAMBIOS.md (22/08/2026): la tabla se muestra siempre, con todas sus columnas, aunque
                todavía no haya candidaturas cargadas — antes, con la lista vacía, ni la tabla ni el
                tablero llegaban a montarse. */}
            {vistaActual === "tabla" ? (
              <TablaCandidaturas candidaturas={candidaturas} contactos={contactos} />
            ) : candidaturas.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
                Todavía no cargaste candidaturas. Creá una o guardá una oferta desde la búsqueda.
              </p>
            ) : (
              <TableroCandidaturas candidaturas={candidaturas} />
            )}
          </div>
        </main>
      </div>
    </>
  );
}
