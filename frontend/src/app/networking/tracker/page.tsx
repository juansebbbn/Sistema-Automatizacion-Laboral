import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import ToggleVista from "@/components/trackers/ToggleVista";
import TableroContactos from "@/components/trackers/contactos/TableroContactos";
import TablaContactos from "@/components/trackers/contactos/TablaContactos";
import FormularioNuevoContacto from "@/components/trackers/contactos/FormularioNuevoContacto";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_NETWORKING } from "@/lib/navegacion-secciones";
import type { Contacto } from "@/lib/tipos";

// Tracker de contactos (CAMBIOS.md, 21/08/2026) — separado de la carga (/networking): acá se hace
// seguimiento de los contactos ya cargados (tablero o tabla) y también el alta manual (pedido
// puntual del usuario: el botón de "+ Nuevo contacto" se mudó acá — /networking quedó dedicada
// solo a la importación masiva del CSV de LinkedIn).
export default async function PaginaTrackerContactos({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string }>;
}) {
  const { vista } = await searchParams;
  const token = await obtenerTokenSesion();

  let contactos: Contacto[];
  try {
    contactos = await llamarApi<Contacto[]>("/api/trackers/contactos", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  const vistaActual = vista === "tablero" ? "tablero" : "tabla";

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_NETWORKING} />
        <main className="min-w-0 flex-1">
          <div className="max-w-5xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-shell-ink">Seguimiento de contactos ({contactos.length})</h1>
                <p className="mt-1 text-shell-muted">
                  A quién conocés, en qué etapa está la relación y cuál es el próximo paso.
                </p>
              </div>
              <ToggleVista
                base="/networking/tracker"
                vistaActual={vistaActual}
                opciones={[
                  { valor: "", etiqueta: "Tabla" },
                  { valor: "tablero", etiqueta: "Tablero" },
                ]}
              />
            </div>

            <FormularioNuevoContacto />

            {/* CAMBIOS.md (22/08/2026): la tabla se muestra siempre, con todas sus columnas, aunque
                todavía no haya contactos cargados. */}
            {vistaActual === "tabla" ? (
              <TablaContactos contactos={contactos} />
            ) : contactos.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
                Todavía no cargaste contactos — agregá uno arriba, o importá tu CSV de LinkedIn
                desde &quot;Carga de contactos&quot;.
              </p>
            ) : (
              <TableroContactos contactos={contactos} />
            )}
          </div>
        </main>
      </div>
    </>
  );
}
