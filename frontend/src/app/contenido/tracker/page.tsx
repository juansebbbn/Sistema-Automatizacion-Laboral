import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import ToggleVista from "@/components/trackers/ToggleVista";
import AgendaContenido from "@/components/trackers/contenido/AgendaContenido";
import TableroContenido from "@/components/trackers/contenido/TableroContenido";
import TablaContenido from "@/components/trackers/contenido/TablaContenido";
import FormularioNuevoItemContenido from "@/components/trackers/contenido/FormularioNuevoItemContenido";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTENIDO } from "@/lib/navegacion-secciones";
import type { Contacto, ItemContenido } from "@/lib/tipos";

// Tracker de contenido, ahora parte de la sección Contenido (CAMBIOS.md, 21/08/2026) — antes
// vivía bajo el hub genérico /trackers junto con los otros dos trackers.
export default async function PaginaTrackerContenido({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string }>;
}) {
  const { vista } = await searchParams;
  const token = await obtenerTokenSesion();

  let items: ItemContenido[];
  let contactos: Contacto[];
  try {
    [items, contactos] = await Promise.all([
      llamarApi<ItemContenido[]>("/api/trackers/contenido", { token }),
      llamarApi<Contacto[]>("/api/trackers/contactos", { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  const vistaActual = vista === "tablero" ? "tablero" : vista === "agenda" ? "agenda" : "tabla";

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTENIDO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold text-shell-ink">Seguimiento de contenido ({items.length})</h1>
              <ToggleVista
                base="/contenido/tracker"
                vistaActual={vistaActual}
                opciones={[
                  { valor: "", etiqueta: "Tabla" },
                  { valor: "agenda", etiqueta: "Agenda" },
                  { valor: "tablero", etiqueta: "Tablero" },
                ]}
              />
            </div>

            <FormularioNuevoItemContenido contactos={contactos} />

            {/* CAMBIOS.md (22/08/2026): la tabla se muestra siempre, con todas sus columnas, aunque
                todavía no haya contenido cargado. */}
            {vistaActual === "tabla" ? (
              <TablaContenido items={items} contactos={contactos} />
            ) : items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
                Todavía no cargaste contenido. Sumá tu primera idea.
              </p>
            ) : vistaActual === "tablero" ? (
              <TableroContenido items={items} />
            ) : (
              <AgendaContenido items={items} />
            )}
          </div>
        </main>
      </div>
    </>
  );
}
