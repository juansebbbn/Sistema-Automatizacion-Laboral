import Link from "next/link";
import { notFound } from "next/navigation";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import TarjetaPosteo from "@/components/contenido/TarjetaPosteo";
import { ErrorSesionInvalida, llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_CONTENIDO } from "@/lib/navegacion-secciones";
import type { FormatoInfo, PosteoGenerado } from "@/lib/tipos";

function formatearFecha(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
}

/** Agrupa por fecha (día) preservando el orden — el historial ya viene ordenado desc por el backend. */
function agruparPorFecha(posteos: PosteoGenerado[]): { fecha: string; posteos: PosteoGenerado[] }[] {
  const grupos: { fecha: string; posteos: PosteoGenerado[] }[] = [];
  for (const posteo of posteos) {
    const fecha = formatearFecha(posteo.creadoEn);
    const grupoActual = grupos[grupos.length - 1];
    if (grupoActual?.fecha === fecha) {
      grupoActual.posteos.push(posteo);
    } else {
      grupos.push({ fecha, posteos: [posteo] });
    }
  }
  return grupos;
}

// Pedido del usuario, 26/08/2026: cada card del historial (ver app/contenido/historial/page.tsx)
// lleva acá — el contenido de un formato puntual, agrupado por fecha.
export default async function PaginaHistorialPorFormato({ params }: { params: Promise<{ formato: string }> }) {
  const { formato } = await params;
  const token = await obtenerTokenSesion();

  let formatos: FormatoInfo[];
  let historial: PosteoGenerado[];
  try {
    [formatos, historial] = await Promise.all([
      llamarApi<FormatoInfo[]>("/api/contenido/formatos", { token }),
      llamarApi<PosteoGenerado[]>("/api/contenido/historial", { token }),
    ]);
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    notFound();
  }

  const infoFormato = formatos.find((f) => f.valor === formato);
  if (!infoFormato) notFound();

  const posteosDelFormato = historial.filter((p) => p.formato === formato);
  const grupos = agruparPorFecha(posteosDelFormato);

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTENIDO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-4xl space-y-6">
            <div>
              <Link href="/contenido/historial" className="text-sm font-medium text-shell-muted hover:text-shell-ink">
                ← Todos los formatos
              </Link>
              <h1 className="mt-2 text-2xl font-semibold text-shell-ink">{infoFormato.etiqueta}</h1>
              <p className="mt-1 text-shell-muted">{posteosDelFormato.length} generado{posteosDelFormato.length === 1 ? "" : "s"}, por fecha.</p>
            </div>

            {grupos.length === 0 ? (
              <p className="text-sm text-shell-muted">Todavía no generaste contenido en este formato.</p>
            ) : (
              <div className="space-y-8">
                {grupos.map((grupo) => (
                  <div key={grupo.fecha} className="space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-shell-muted">{grupo.fecha}</h2>
                    <div className="space-y-3">
                      {grupo.posteos.map((posteo) => (
                        <TarjetaPosteo key={posteo.id} posteo={posteo} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
