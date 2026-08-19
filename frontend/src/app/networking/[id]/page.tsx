import BarraNavegacion from "@/components/BarraNavegacion";
import FichaContacto from "@/components/networking/FichaContacto";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { ContactoNetworking, InteraccionNetworking } from "@/lib/tipos";

export default async function PaginaContacto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  let contacto: ContactoNetworking;
  let interacciones: InteraccionNetworking[];
  try {
    [contacto, interacciones] = await Promise.all([
      llamarApi<ContactoNetworking>(`/api/networking/contactos/${id}`, { token }),
      llamarApi<InteraccionNetworking[]>(`/api/networking/contactos/${id}/interacciones`, { token }),
    ]);
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <FichaContacto contacto={contacto} interacciones={interacciones} />
      </main>
    </>
  );
}
