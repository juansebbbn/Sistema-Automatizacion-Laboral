import BarraNavegacion from "@/components/BarraNavegacion";
import MapaEmpresas from "@/components/empresas/MapaEmpresas";

// "Empresas" del menú principal pasa a ser directamente el mapa (CAMBIOS.md, 27/08/2026) — el
// tracker de empresas se mudó a /seguimiento/empresas, así que esta sección quedó con un solo
// contenido y ya no necesita BarraLateralSeccion.
export default function PaginaEmpresas() {
  return (
    <>
      <BarraNavegacion />
      <div className="px-6 py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-shell-ink">Mapa de empresas</h1>
            <p className="mt-1 text-shell-muted">
              Todavía sin datos cargados — en una próxima etapa vamos a sumar empresas de software
              por ciudad.
            </p>
          </div>

          <MapaEmpresas />
        </div>
      </div>
    </>
  );
}
