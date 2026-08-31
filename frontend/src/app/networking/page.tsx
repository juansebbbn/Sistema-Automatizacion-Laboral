import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioImportarCsv from "@/components/trackers/contactos/FormularioImportarCsv";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTACTOS } from "@/lib/navegacion-secciones";
import type { Contacto } from "@/lib/tipos";

// Carga de contactos (CAMBIOS.md, 27/08/2026: el tracker se mudó a /seguimiento/contactos). El
// alta manual vive en el tracker — acá queda la importación masiva del CSV de LinkedIn y, desde
// que se sumó "Analizar contacto" a la sección, la BarraLateralSeccion vuelve a tener sentido.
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
        <BarraLateralSeccion enlaces={ENLACES_CONTACTOS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Carga de contactos</h1>
              <p className="mt-2 text-shell-muted">
                Importá tus conexiones de LinkedIn — ya tenés{" "}
                {contactos.length} contacto{contactos.length === 1 ? "" : "s"} cargado
                {contactos.length === 1 ? "" : "s"}. Para agregar uno a mano, andá a{" "}
                <Link href="/seguimiento/contactos" className="text-primary hover:underline">Seguimiento</Link>.
              </p>
            </div>

            <FormularioImportarCsv />
          </div>
        </main>
      </div>
    </>
  );
}
