import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioAuditoria from "@/components/auditor/FormularioAuditoria";
import ListaHistorialAuditorias from "@/components/auditor/ListaHistorialAuditorias";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { AuditoriaRespuesta } from "@/lib/tipos";

// Auditor de perfil multi-plataforma (documentacion/SPEC.md sección 7). El historial se trae
// server-side (mismo patrón que teoria/onboarding); el formulario, al guardar una auditoría
// nueva, llama a router.refresh() para que este server component vuelva a traer la lista.
export default async function PaginaAuditorPerfil() {
  const token = await obtenerTokenSesion();
  let historial: AuditoriaRespuesta[];
  try {
    historial = await llamarApi<AuditoriaRespuesta[]>("/api/auditor/perfil/historial", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-2xl space-y-10 px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Auditor de perfil</h1>
          <p className="mt-2 text-neutral-600">
            Elegí la plataforma y el campo, pegá lo que tenés hoy, y recibí una evaluación con
            sugerencia lista para pegar — vos decidís si la aplicás. Repetible en cualquier
            momento: cada corrida queda en el historial de abajo.
          </p>
        </div>

        <FormularioAuditoria />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-900">Historial</h2>
          <ListaHistorialAuditorias historial={historial} />
        </section>
      </main>
    </>
  );
}
