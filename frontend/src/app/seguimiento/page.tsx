import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import TarjetaTracker from "@/components/seguimiento/TarjetaTracker";
import ProximasAcciones from "@/components/seguimiento/ProximasAcciones";
import { desdeCandidaturas, desdeContactos, desdeContenido, desdeEmpresas } from "@/lib/agenda-seguimiento";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_SEGUIMIENTO } from "@/lib/navegacion-secciones";
import type { Candidatura, Contacto, Empresa, ItemContenido, ProximoPasoEmpresa } from "@/lib/tipos";

// Página principal de Seguimiento (CAMBIOS.md, 27/08/2026) — reemplaza a los 4 trackers dispersos
// en sus secciones de origen (Ofertas, Contenido, Networking, Empresas). Un solo lugar para ver de
// un vistazo cuánto hay cargado en cada uno y qué próximas acciones (de cualquiera de los 4) tocan
// más pronto.
export default async function PaginaSeguimiento() {
  const token = await obtenerTokenSesion();

  let candidaturas: Candidatura[];
  let contactos: Contacto[];
  let items: ItemContenido[];
  let empresas: Empresa[];
  let proximosPasosEmpresas: ProximoPasoEmpresa[];
  try {
    [candidaturas, contactos, items, empresas, proximosPasosEmpresas] = await Promise.all([
      llamarApi<Candidatura[]>("/api/trackers/candidaturas", { token }),
      llamarApi<Contacto[]>("/api/trackers/contactos", { token }),
      llamarApi<ItemContenido[]>("/api/trackers/contenido", { token }),
      llamarApi<Empresa[]>("/api/empresas", { token }),
      llamarApi<ProximoPasoEmpresa[]>("/api/empresas/proximos-pasos", { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  const acciones = [
    ...desdeCandidaturas(candidaturas),
    ...desdeContactos(contactos),
    ...desdeContenido(items),
    ...desdeEmpresas(proximosPasosEmpresas),
  ];

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_SEGUIMIENTO} />
        <main className="min-w-0 flex-1">
          <div className="max-w-5xl space-y-8">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Seguimiento</h1>
              <p className="mt-1 text-shell-muted">Los 4 trackers y qué falta hacer en cada uno.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <TarjetaTracker
                titulo="Candidaturas"
                cantidad={candidaturas.length}
                descripcion="Postulaciones laborales en curso"
                href="/seguimiento/candidaturas"
                colorClaseTexto="text-candidaturas"
                colorClaseFondo="bg-candidaturas-tint"
              />
              <TarjetaTracker
                titulo="Contenido"
                cantidad={items.length}
                descripcion="Ideas, borradores y posteos"
                href="/seguimiento/contenido"
                colorClaseTexto="text-contenido"
                colorClaseFondo="bg-contenido-tint"
              />
              <TarjetaTracker
                titulo="Contactos"
                cantidad={contactos.length}
                descripcion="Networking y relaciones"
                href="/seguimiento/contactos"
                colorClaseTexto="text-primary"
                colorClaseFondo="bg-primary-tint"
              />
              <TarjetaTracker
                titulo="Empresas"
                cantidad={empresas.length}
                descripcion="Empresas que te interesan"
                href="/seguimiento/empresas"
                colorClaseTexto="text-primary"
                colorClaseFondo="bg-primary-tint"
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-shell-ink">Próximas acciones</h2>
              <ProximasAcciones acciones={acciones} />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
