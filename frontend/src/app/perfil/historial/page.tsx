import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import ListaHistorialAuditorias from "@/components/auditor/ListaHistorialAuditorias";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_PERFIL } from "@/lib/navegacion-secciones";
import type { AuditoriaRespuesta } from "@/lib/tipos";

// Historial completo del auditor de perfil, movido a su propia ruta (CAMBIOS.md, 21/08/2026) —
// antes vivía inline debajo del formulario en /perfil. Se navega con la barra lateral, sin un
// link de "volver" (CAMBIOS.md, 21/08/2026).
export default async function PaginaHistorialAuditor() {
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
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_PERFIL} />
        <main className="min-w-0 flex-1">
          <div className="max-w-4xl space-y-6">
            <h1 className="text-2xl font-semibold text-shell-ink">Historial de auditorías</h1>

            <ListaHistorialAuditorias historial={historial} />
          </div>
        </main>
      </div>
    </>
  );
}
