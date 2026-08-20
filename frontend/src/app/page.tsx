import { redirect } from "next/navigation";

// CAMBIOS.md (20/08/2026): se saca la página de "Inicio" (el dashboard con progreso de
// onboarding + cards de módulos, agregado el 19/08/2026) — "/" queda como un simple redirect a
// /onboarding, el punto de partida real del sistema (SPEC.md sección 6: "la base de todo el
// sistema"), en vez de una pantalla intermedia propia. Se mantiene esta ruta (no se borra del
// todo) para que un bookmark o el dominio pelado sigan aterrizando en algún lado con sentido.
export default function PaginaInicio() {
  redirect("/onboarding");
}
