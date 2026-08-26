import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import TablaEmpresas from "@/components/empresas/TablaEmpresas";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_EMPRESAS } from "@/lib/navegacion-secciones";
import type { Empresa } from "@/lib/tipos";

// Tracker "Empresas" — estilo Excel, igual al resto de los trackers (CAMBIOS.md, 26/08/2026:
// simplificado, sin research por IA). Sidebar con "Tracker"/"Mapa" (26/08/2026: se agregó el mapa).
export default async function PaginaEmpresas() {
  const token = await obtenerTokenSesion();

  let empresas: Empresa[];
  try {
    empresas = await llamarApi<Empresa[]>("/api/empresas", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_EMPRESAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-5xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Empresas ({empresas.length})</h1>
              <p className="mt-1 text-shell-muted">Seguimiento de las empresas que te interesan.</p>
            </div>

            <TablaEmpresas empresas={empresas} />
          </div>
        </main>
      </div>
    </>
  );
}
