import BarraNavegacion from "@/components/BarraNavegacion";

// Home provisorio: solo confirma que el login end-to-end funciona. Se reemplaza por el
// dashboard real a medida que se implementen los módulos del roadmap (SPEC.md sección 12).
export default function PaginaInicio() {
  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-neutral-900">Sesión iniciada</h1>
        <p className="mt-2 text-neutral-600">
          Los módulos del roadmap (onboarding, teoría, auditor de perfil, contenido, ofertas y
          networking) se van a ir agregando acá — ver <code>PROGRESO.md</code> para el estado
          actual.
        </p>
      </main>
    </>
  );
}
