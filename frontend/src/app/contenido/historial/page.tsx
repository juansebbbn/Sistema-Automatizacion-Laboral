import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTENIDO } from "@/lib/navegacion-secciones";
import type { FormatoInfo, PosteoGenerado } from "@/lib/tipos";

// Pedido del usuario, 26/08/2026: el historial pasa de ser una lista plana a un grid de cards por
// formato — cada card lleva a /contenido/historial/{formato}, que agrupa ese formato puntual por
// fecha (ver esa página). Antes era una sola lista de TarjetaPosteo sin agrupar.
export default async function PaginaHistorialContenido() {
  const token = await obtenerTokenSesion();
  let formatos: FormatoInfo[];
  let historial: PosteoGenerado[];
  try {
    [formatos, historial] = await Promise.all([
      llamarApi<FormatoInfo[]>("/api/contenido/formatos", { token }),
      llamarApi<PosteoGenerado[]>("/api/contenido/historial", { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  const cantidadPorFormato = new Map<string, number>();
  for (const posteo of historial) {
    cantidadPorFormato.set(posteo.formato, (cantidadPorFormato.get(posteo.formato) ?? 0) + 1);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTENIDO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-6xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Historial de contenido</h1>
              <p className="mt-1 text-shell-muted">Elegí un formato para ver lo generado en ese formato, ordenado por fecha.</p>
            </div>

            {historial.length === 0 && (
              <p className="text-sm text-shell-muted">Todavía no generaste contenido.</p>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {formatos.map((formato) => {
                const cantidad = cantidadPorFormato.get(formato.valor) ?? 0;
                return (
                  <Link
                    key={formato.valor}
                    href={`/contenido/historial/${formato.valor}`}
                    aria-disabled={cantidad === 0}
                    className={`flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-white p-6 text-center shadow-sm transition-colors ${
                      cantidad === 0 ? "pointer-events-none opacity-50" : "hover:border-contenido"
                    }`}
                  >
                    <span className="text-sm font-semibold text-ink">{formato.etiqueta}</span>
                    <span className="rounded-full bg-contenido-tint px-2 py-0.5 text-xs font-medium text-contenido">
                      {cantidad} {cantidad === 1 ? "posteo" : "posteos"}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
