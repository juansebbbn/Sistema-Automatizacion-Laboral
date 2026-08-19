import BarraNavegacion from "@/components/BarraNavegacion";
import TableroCandidaturas from "@/components/candidaturas/TableroCandidaturas";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { Candidatura } from "@/lib/tipos";

export default async function PaginaCandidaturas() {
  const token = await obtenerTokenSesion();
  let candidaturas: Candidatura[];
  try {
    candidaturas = await llamarApi<Candidatura[]>("/api/candidaturas", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-5xl space-y-6 px-6 py-10">
        <h1 className="text-2xl font-semibold text-neutral-900">Candidaturas</h1>
        <TableroCandidaturas candidaturas={candidaturas} />
      </main>
    </>
  );
}
