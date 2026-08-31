import { notFound } from "next/navigation";
import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import SeccionDatosGenerales from "@/components/trackers/empresas/SeccionDatosGenerales";
import SeccionContactos from "@/components/trackers/empresas/SeccionContactos";
import SeccionInteracciones from "@/components/trackers/empresas/SeccionInteracciones";
import { ErrorSesionInvalida, llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_SEGUIMIENTO } from "@/lib/navegacion-secciones";
import type { EmpresaDetalle } from "@/lib/tipos";

// Ficha de la empresa — datos generales editables, contactos y timeline de interacciones (mismo
// patrón que FichaContacto/FichaCandidatura).
export default async function PaginaDetalleEmpresa({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  let empresa: EmpresaDetalle;
  try {
    empresa = await llamarApi<EmpresaDetalle>(`/api/empresas/${id}`, { token });
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    notFound();
  }

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_SEGUIMIENTO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-3xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">{empresa.nombre}</h1>
              {empresa.rubro && <p className="mt-1 text-shell-muted">{empresa.rubro}</p>}
            </div>

            <SeccionDatosGenerales empresa={empresa} />
            <SeccionContactos empresaId={empresa.id} contactos={empresa.contactos} />
            <SeccionInteracciones empresaId={empresa.id} interacciones={empresa.interacciones} contactos={empresa.contactos} />
          </div>
        </main>
      </div>
    </>
  );
}
