import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import MapaEmpresas from "@/components/empresas/MapaEmpresas";
import { ENLACES_EMPRESAS } from "@/lib/navegacion-secciones";

// Pedido del usuario, 26/08/2026: por ahora solo el mapa, sin datos — la próxima etapa carga
// empresas de software por ciudad.
export default function PaginaMapaEmpresas() {
  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_EMPRESAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-5xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Mapa de empresas</h1>
              <p className="mt-1 text-shell-muted">
                Todavía sin datos cargados — en una próxima etapa vamos a sumar empresas de
                software por ciudad.
              </p>
            </div>

            <MapaEmpresas />
          </div>
        </main>
      </div>
    </>
  );
}
