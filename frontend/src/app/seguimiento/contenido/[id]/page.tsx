import { notFound } from "next/navigation";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FichaItemContenido from "@/components/trackers/contenido/FichaItemContenido";
import { llamarApi, redirigirSiSesionInvalida, ErrorSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_SEGUIMIENTO } from "@/lib/navegacion-secciones";
import type { Contacto, ItemContenido } from "@/lib/tipos";

export default async function PaginaFichaItemContenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  let item: ItemContenido;
  let contactos: Contacto[];
  try {
    [item, contactos] = await Promise.all([
      llamarApi<ItemContenido>(`/api/trackers/contenido/${id}`, { token }),
      llamarApi<Contacto[]>("/api/trackers/contactos", { token }),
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
          <div className="max-w-6xl space-y-6">
            <div>
              <span className="inline-flex rounded-full bg-contenido-tint px-3 py-1 text-xs font-semibold text-contenido">
                Contenido
              </span>
              <h1 className="mt-2 text-2xl font-semibold text-shell-ink">{item.titulo}</h1>
            </div>
            <FichaItemContenido item={item} contactos={contactos} />
          </div>
        </main>
      </div>
    </>
  );
}
