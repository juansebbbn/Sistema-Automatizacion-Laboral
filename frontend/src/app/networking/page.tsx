import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioNuevoContacto from "@/components/trackers/contactos/FormularioNuevoContacto";
import FormularioImportarCsv from "@/components/trackers/contactos/FormularioImportarCsv";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_NETWORKING } from "@/lib/navegacion-secciones";
import type { Contacto } from "@/lib/tipos";

// Carga de contactos (CAMBIOS.md, 21/08/2026) — separada del tracker (/networking/tracker): acá
// solo se agregan contactos (a mano o importando el CSV de LinkedIn), el seguimiento vive en la
// otra página.
export default async function PaginaCargaContactos() {
  const token = await obtenerTokenSesion();
  let contactos: Contacto[];
  try {
    contactos = await llamarApi<Contacto[]>("/api/trackers/contactos", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_NETWORKING} />
        <main className="min-w-0 flex-1">
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Carga de contactos</h1>
              <p className="mt-2 text-slate">
                Creá un contacto a mano o importá tus conexiones de LinkedIn — ya tenés{" "}
                {contactos.length} contacto{contactos.length === 1 ? "" : "s"} cargado
                {contactos.length === 1 ? "" : "s"}.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <FormularioNuevoContacto />
              <FormularioImportarCsv />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
