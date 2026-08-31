import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioAnalizarContacto from "@/components/trackers/contactos/FormularioAnalizarContacto";
import { ENLACES_CONTACTOS } from "@/lib/navegacion-secciones";

// Analizar contacto (CAMBIOS.md, 27/08/2026): perfil pegado a mano + guía de búsqueda, dos formas
// de IA sobre contactos que antes no tenían pantalla propia — ver FormularioAnalizarContacto.
export default function PaginaAnalizarContacto() {
  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_CONTACTOS} />
        <main className="min-w-0 flex-1">
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Analizar contacto</h1>
              <p className="mt-2 text-shell-muted">
                Evaluá si vale la pena contactar a alguien puntual, o pedí ideas de a quién buscar.
              </p>
            </div>

            <FormularioAnalizarContacto />
          </div>
        </main>
      </div>
    </>
  );
}
