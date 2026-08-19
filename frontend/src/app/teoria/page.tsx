import BarraNavegacion from "@/components/BarraNavegacion";
import TarjetaConcepto from "@/components/teoria/TarjetaConcepto";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { ConceptoTeorico, ReferenciaBibliografica } from "@/lib/tipos";

// Navegación por categoría (documentacion/SPEC.md sección 11.3). El orden y las etiquetas son
// los mismos que enumera el enum de "categoria" en el modelo de datos — se listan todas, incluso
// las que todavía no tienen contenido curado (ver PROGRESO.md), para que no parezca un error.
const CATEGORIAS: { valor: string; etiqueta: string }[] = [
  { valor: "empleabilidad", etiqueta: "Empleabilidad" },
  { valor: "marca_personal", etiqueta: "Marca personal" },
  { valor: "networking", etiqueta: "Networking" },
  { valor: "busqueda_estrategica", etiqueta: "Búsqueda estratégica" },
  { valor: "bienestar_en_la_busqueda", etiqueta: "Bienestar en la búsqueda" },
];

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
      <main className="mx-auto max-w-3xl space-y-10 px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Conceptos y bibliografía</h1>
          <p className="mt-2 text-neutral-600">
            El fundamento teórico detrás de por qué el sistema funciona como funciona — para
            entender el porqué, no solo recibir resultados.
          </p>
        </div>

        <nav className="flex flex-wrap gap-2 text-sm">
          {CATEGORIAS.map((cat) => (
            <a
              key={cat.valor}
              href={`#${cat.valor}`}
              className="rounded-full border border-neutral-300 px-3 py-1 text-neutral-700 hover:border-neutral-900 hover:text-neutral-900"
            >
              {cat.etiqueta}
            </a>
          ))}
        </nav>

        {CATEGORIAS.map((cat) => {
          const conceptosDeCategoria = conceptos.filter((c) => c.categoria === cat.valor);
          return (
            <section key={cat.valor} id={cat.valor} className="scroll-mt-20 space-y-4">
              <h2 className="text-lg font-semibold text-neutral-900">{cat.etiqueta}</h2>
              {conceptosDeCategoria.length === 0 ? (
                <p className="text-sm text-neutral-400">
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

        <section className="space-y-3 border-t border-neutral-200 pt-8">
          <h2 className="text-lg font-semibold text-neutral-900">Bibliografía completa</h2>
          <ul className="space-y-1 text-sm text-neutral-700">
            {bibliografia.map((ref) => (
              <li key={ref.id}>
                {ref.titulo}
                {ref.autor && <span className="text-neutral-500"> — {ref.autor}</span>}
                {ref.anio && <span className="text-neutral-500"> ({ref.anio})</span>}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
