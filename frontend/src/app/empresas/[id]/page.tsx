import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import SeccionDatosGenerales from "@/components/empresas/SeccionDatosGenerales";
import SeccionContactos from "@/components/empresas/SeccionContactos";
import SeccionInteracciones from "@/components/empresas/SeccionInteracciones";
import SeccionNoticias from "@/components/empresas/SeccionNoticias";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_EMPRESAS } from "@/lib/navegacion-secciones";
import type { EmpresaDetalle } from "@/lib/tipos";

// Pantalla 3 del módulo "Empresas": detalle — datos generales editables, contactos, timeline de
// interacciones y noticias del último research.
export default async function PaginaDetalleEmpresa({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  let empresa: EmpresaDetalle;
  try {
    empresa = await llamarApi<EmpresaDetalle>(`/api/empresas/${id}`, { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_EMPRESAS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-3xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-ink">{empresa.razonSocial}</h1>
              {empresa.rubro && <p className="mt-1 text-slate">{empresa.rubro}</p>}
            </div>

            <SeccionDatosGenerales empresa={empresa} />
            <SeccionNoticias noticias={empresa.noticiasRecientes} />
            <SeccionContactos empresaId={empresa.id} contactos={empresa.contactos} />
            <SeccionInteracciones empresaId={empresa.id} interacciones={empresa.interacciones} contactos={empresa.contactos} />
          </div>
        </main>
      </div>
    </>
  );
}
