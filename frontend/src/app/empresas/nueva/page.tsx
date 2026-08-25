import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioNuevaEmpresa from "@/components/empresas/FormularioNuevaEmpresa";
import { ENLACES_EMPRESAS } from "@/lib/navegacion-secciones";

// Pantalla 1 del módulo "Empresas" (research automático o carga manual) — ver
// components/empresas/FormularioNuevaEmpresa.tsx para la lógica completa.
export default function PaginaNuevaEmpresa() {
  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_EMPRESAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-3xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Nueva empresa</h1>
              <p className="mt-2 text-slate">
                Investigá una empresa con IA (busca en la web y te muestra qué encontró, para que
                confirmes antes de guardar) o cargala a mano.
              </p>
            </div>
            <FormularioNuevaEmpresa />
          </div>
        </main>
      </div>
    </>
  );
}
