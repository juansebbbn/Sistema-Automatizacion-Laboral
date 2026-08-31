import { notFound } from "next/navigation";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FichaContacto from "@/components/trackers/contactos/FichaContacto";
import { llamarApi, redirigirSiSesionInvalida, ErrorSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_SEGUIMIENTO } from "@/lib/navegacion-secciones";
import type { Contacto, InteraccionContacto } from "@/lib/tipos";

export default async function PaginaFichaContacto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  let contacto: Contacto;
  let interacciones: InteraccionContacto[];
  try {
    [contacto, interacciones] = await Promise.all([
      llamarApi<Contacto>(`/api/trackers/contactos/${id}`, { token }),
      llamarApi<InteraccionContacto[]>(`/api/trackers/contactos/${id}/interacciones`, { token }),
    ]);
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    notFound();
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_SEGUIMIENTO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-2xl space-y-6">
            <div>
              <span className="inline-flex rounded-full bg-primary-tint px-3 py-1 text-xs font-semibold text-primary">
                Contactos
              </span>
              <h1 className="mt-2 text-2xl font-semibold text-shell-ink">{contacto.nombre}</h1>
            </div>
            <FichaContacto contacto={contacto} interacciones={interacciones} />
          </div>
        </main>
      </div>
    </>
  );
}
