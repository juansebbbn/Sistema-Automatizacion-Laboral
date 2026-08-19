import BarraNavegacion from "@/components/BarraNavegacion";
import FichaCandidatura from "@/components/candidaturas/FichaCandidatura";
import { llamarApi } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { Candidatura, EventoCandidatura } from "@/lib/tipos";

export default async function PaginaCandidatura({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  const [candidatura, eventos] = await Promise.all([
    llamarApi<Candidatura>(`/api/candidaturas/${id}`, { token }),
    llamarApi<EventoCandidatura[]>(`/api/candidaturas/${id}/eventos`, { token }),
  ]);

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <FichaCandidatura candidatura={candidatura} eventos={eventos} />
      </main>
    </>
  );
}
