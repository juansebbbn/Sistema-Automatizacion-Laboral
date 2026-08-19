import BarraNavegacion from "@/components/BarraNavegacion";
import FormularioImportarCsv from "@/components/networking/FormularioImportarCsv";
import FormularioGuiaBusqueda from "@/components/networking/FormularioGuiaBusqueda";
import TablaContactos from "@/components/networking/TablaContactos";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { ContactoNetworking } from "@/lib/tipos";

// Tracker de networking (documentacion/SPEC.md sección 10). Contactos server-side, igual que el
// resto de los módulos; el formulario de importación llama a router.refresh() al terminar.
export default async function PaginaNetworking() {
  const token = await obtenerTokenSesion();
  let contactos: ContactoNetworking[];
  try {
    contactos = await llamarApi<ContactoNetworking[]>("/api/networking/contactos", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-3xl space-y-8 px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Networking</h1>
          <p className="mt-2 text-neutral-600">
            Importá tus conexiones de LinkedIn para armar el tracker — nunca se buscan contactos
            por cuenta propia, todo sale de lo que vos subís.
          </p>
        </div>

        <FormularioImportarCsv />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-900">Contactos ({contactos.length})</h2>
          <TablaContactos contactos={contactos} />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-neutral-900">Guía de búsqueda asistida</h2>
          <FormularioGuiaBusqueda />
        </section>
      </main>
    </>
  );
}
