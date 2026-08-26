import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import BibliotecaImagenesEjemplo from "@/components/contenido/BibliotecaImagenesEjemplo";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTENIDO } from "@/lib/navegacion-secciones";
import type { FormatoInfo } from "@/lib/tipos";

// Biblioteca de imágenes de ejemplo, movida a su propia ruta (CAMBIOS.md, 21/08/2026) — antes
// vivía inline al lado del formulario de generación en /contenido. Se navega con la barra
// lateral, sin un link de "volver" (CAMBIOS.md, 21/08/2026).
export default async function PaginaImagenesEjemplo() {
  const token = await obtenerTokenSesion();
  let formatos: FormatoInfo[];
  try {
    formatos = await llamarApi<FormatoInfo[]>("/api/contenido/formatos", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTENIDO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Imágenes de ejemplo</h1>
              <p className="mt-2 text-shell-muted">
                El generador usa automáticamente estas imágenes como referencia visual real al
                generar. Marcá &quot;me gusta&quot; en las que más te convenzan — esa preferencia (y
                las que acompañaron un posteo que marcaste &quot;usado&quot;) hace que se prioricen
                con el tiempo.
              </p>
            </div>

            <BibliotecaImagenesEjemplo formatos={formatos} />
          </div>
        </main>
      </div>
    </>
  );
}
