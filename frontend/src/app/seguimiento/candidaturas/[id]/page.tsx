import { notFound } from "next/navigation";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FichaCandidatura from "@/components/trackers/candidaturas/FichaCandidatura";
import { llamarApi, redirigirSiSesionInvalida, ErrorSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_SEGUIMIENTO } from "@/lib/navegacion-secciones";
import type { Candidatura, Contacto, EventoCandidatura } from "@/lib/tipos";

export default async function PaginaFichaCandidatura({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  let candidatura: Candidatura;
  let eventos: EventoCandidatura[];
  let contactos: Contacto[];
  try {
    [candidatura, eventos, contactos] = await Promise.all([
      llamarApi<Candidatura>(`/api/trackers/candidaturas/${id}`, { token }),
      llamarApi<EventoCandidatura[]>(`/api/trackers/candidaturas/${id}/eventos`, { token }),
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
              <span className="inline-flex rounded-full bg-candidaturas-tint px-3 py-1 text-xs font-semibold text-candidaturas">
                Candidaturas
              </span>
              <h1 className="mt-2 text-2xl font-semibold text-shell-ink">
                {candidatura.puesto} — {candidatura.empresa}
              </h1>
            </div>
            <FichaCandidatura candidatura={candidatura} eventos={eventos} contactos={contactos} />
          </div>
        </main>
      </div>
    </>
  );
}
