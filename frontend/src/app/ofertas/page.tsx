import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";
import PanelKeywords from "@/components/ofertas/PanelKeywords";
import TarjetaOferta from "@/components/ofertas/TarjetaOferta";
import FormularioAnalisis from "@/components/ofertas/FormularioAnalisis";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { KeywordBusqueda, OfertaResultado } from "@/lib/tipos";

const REGIONES = [
  { valor: "", etiqueta: "Todas" },
  { valor: "latam", etiqueta: "LATAM" },
  { valor: "europa", etiqueta: "Europa" },
  { valor: "norteamerica", etiqueta: "Norteamérica" },
  { valor: "asia", etiqueta: "Asia" },
  { valor: "global", etiqueta: "Global / remoto" },
];

const PLATAFORMAS = [
  { valor: "", etiqueta: "Todas" },
  { valor: "linkedin", etiqueta: "LinkedIn" },
  { valor: "getonboard", etiqueta: "Get on Board" },
  { valor: "torre", etiqueta: "Torre.ai" },
  { valor: "indeed", etiqueta: "Indeed" },
  { valor: "glassdoor", etiqueta: "Glassdoor" },
  { valor: "arbeitnow", etiqueta: "Arbeitnow" },
  { valor: "remoteok", etiqueta: "RemoteOK" },
  { valor: "otras", etiqueta: "Otras" },
];

interface ParametrosBusqueda {
  region?: string;
  pais?: string;
  plataformaOrigen?: string;
}

export default async function PaginaOfertas({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusqueda>;
}) {
  const { region, pais, plataformaOrigen } = await searchParams;
  const token = await obtenerTokenSesion();

  const query = new URLSearchParams();
  if (region) query.set("region", region);
  if (pais) query.set("pais", pais);
  if (plataformaOrigen) query.set("plataformaOrigen", plataformaOrigen);

  let keywords: KeywordBusqueda[];
  let ofertas: OfertaResultado[];
  try {
    [keywords, ofertas] = await Promise.all([
      llamarApi<KeywordBusqueda[]>("/api/ofertas/keywords", { token }),
      llamarApi<OfertaResultado[]>(`/api/ofertas/buscar?${query.toString()}`, { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  const soloUnaPlataforma = plataformaOrigen && plataformaOrigen !== "otras";

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-3xl space-y-8 px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Ofertas</h1>
            <p className="mt-1 text-neutral-600">
              Rankeadas según tu perfil de marca personal — sin mostrar de qué fuente técnica
              vino cada una.
            </p>
          </div>
          <Link href="/ofertas/candidaturas" className="text-sm text-neutral-700 underline">
            Ver candidaturas →
          </Link>
        </div>

        <PanelKeywords keywords={keywords} />

        <form method="get" className="flex flex-wrap gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-700">Región</label>
            <select name="region" defaultValue={region ?? ""} className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm">
              {REGIONES.map((r) => (
                <option key={r.valor} value={r.valor}>
                  {r.etiqueta}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-700">País</label>
            <input name="pais" defaultValue={pais ?? ""} placeholder="Ej: AR" className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-700">Plataforma de origen</label>
            <select name="plataformaOrigen" defaultValue={plataformaOrigen ?? ""} className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm">
              {PLATAFORMAS.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.etiqueta}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="self-end rounded-md bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-neutral-800">
            Filtrar
          </button>
        </form>

        {soloUnaPlataforma && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Cobertura parcial: este filtro solo puede mostrar lo que las fuentes agregadoras
            lograron identificar como originado en esa plataforma — no es una búsqueda
            exhaustiva dentro de ella (documentacion/RESEARCH.md sección 6.9).
          </p>
        )}

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-900">Resultados ({ofertas.length})</h2>
          {keywords.filter((k) => k.activa).length === 0 ? (
            <p className="text-sm text-neutral-400">Generá tus keywords arriba para empezar a buscar.</p>
          ) : ofertas.length === 0 ? (
            <p className="text-sm text-neutral-400">Sin resultados para estos filtros todavía.</p>
          ) : (
            <div className="space-y-3">
              {ofertas.map((oferta) => (
                <TarjetaOferta key={oferta.id} oferta={oferta} />
              ))}
            </div>
          )}
        </section>

        <FormularioAnalisis />
      </main>
    </>
  );
}
