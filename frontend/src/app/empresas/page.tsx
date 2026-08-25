import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import BuscadorEmpresas from "@/components/empresas/BuscadorEmpresas";
import TablaEmpresas from "@/components/empresas/TablaEmpresas";
import PaginacionEmpresas from "@/components/empresas/PaginacionEmpresas";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_EMPRESAS } from "@/lib/navegacion-secciones";
import type { PaginaEmpresas } from "@/lib/tipos";

// Pantalla 2 del módulo "Empresas" — listado con búsqueda y paginación (GET /api/empresas).
export default async function PaginaEmpresasListado({
  searchParams,
}: {
  searchParams: Promise<{ busqueda?: string; pagina?: string }>;
}) {
  const { busqueda = "", pagina = "0" } = await searchParams;
  const token = await obtenerTokenSesion();

  const parametros = new URLSearchParams();
  if (busqueda) parametros.set("busqueda", busqueda);
  parametros.set("pagina", pagina);

  let resultado: PaginaEmpresas;
  try {
    resultado = await llamarApi<PaginaEmpresas>(`/api/empresas?${parametros.toString()}`, { token });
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-ink">Empresas ({resultado.totalElementos})</h1>
                <p className="mt-1 text-slate">Research y CRM básico de las empresas que te interesan.</p>
              </div>
              <Link href="/empresas/nueva" className="rounded-md bg-success px-4 py-2 text-sm font-medium text-white hover:bg-success-dark">
                + Nueva empresa
              </Link>
            </div>

            <BuscadorEmpresas busquedaInicial={busqueda} />
            <TablaEmpresas empresas={resultado.contenido} />
            <PaginacionEmpresas pagina={resultado.pagina} totalPaginas={resultado.totalPaginas} busqueda={busqueda} />
          </div>
        </main>
      </div>
    </>
  );
}
