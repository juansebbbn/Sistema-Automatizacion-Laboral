import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import TarjetaConcepto from "@/components/teoria/TarjetaConcepto";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { CATEGORIAS_TEORIA, ENLACES_TEORIA } from "@/lib/navegacion-secciones";
import type { ConceptoTeorico, ReferenciaBibliografica } from "@/lib/tipos";

export default async function PaginaTeoria() {
  const token = await obtenerTokenSesion();
  let conceptos: ConceptoTeorico[];
  let bibliografia: ReferenciaBibliografica[];
  try {
    [conceptos, bibliografia] = await Promise.all([
      llamarApi<ConceptoTeorico[]>("/api/teoria/conceptos", { token }),
      llamarApi<ReferenciaBibliografica[]>("/api/teoria/bibliografia", { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_TEORIA} />
        <main className="min-w-0 flex-1">
          <div className="max-w-3xl space-y-10">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Conceptos y bibliografía</h1>
              <p className="mt-2 text-shell-muted">
                El fundamento teórico detrás de por qué el sistema funciona como funciona — para
                entender el porqué, no solo recibir resultados.
              </p>
            </div>

            {CATEGORIAS_TEORIA.map((cat) => {
              const conceptosDeCategoria = conceptos.filter((c) => c.categoria === cat.valor);
              return (
                <section key={cat.valor} id={cat.valor} className="scroll-mt-20 space-y-4">
                  <h2 className="text-lg font-semibold text-shell-ink">{cat.etiqueta}</h2>
                  {conceptosDeCategoria.length === 0 ? (
                    <p className="text-sm text-shell-muted">
                      Todavía no hay contenido curado en esta categoría.
                    </p>
                  ) : (
                    conceptosDeCategoria.map((concepto) => (
                      <TarjetaConcepto key={concepto.id} concepto={concepto} />
                    ))
                  )}
                </section>
              );
            })}

            <section className="space-y-3 border-t border-white/15 pt-8">
              <h2 className="text-lg font-semibold text-shell-ink">Bibliografía completa</h2>
              <ul className="space-y-1 text-sm text-shell-ink">
                {bibliografia.map((ref) => (
                  <li key={ref.id}>
                    {ref.titulo}
                    {ref.autor && <span className="text-shell-muted"> — {ref.autor}</span>}
                    {ref.anio && <span className="text-shell-muted"> ({ref.anio})</span>}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
