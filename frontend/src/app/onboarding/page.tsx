import BarraNavegacion from "@/components/BarraNavegacion";
import AsistenteOnboarding from "@/components/onboarding/AsistenteOnboarding";
import { ErrorSesionInvalida, llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { PerfilMarcaPersonal } from "@/lib/tipos";

// Server component: precarga el perfil ya guardado (si existe) para que el wizard arranque en
// el primer bloque incompleto en vez de siempre en el 1 (documentacion/SPEC.md sección 6).
async function obtenerPerfilExistente(): Promise<PerfilMarcaPersonal | null> {
  const token = await obtenerTokenSesion();
  if (!token) return null;

  try {
    return await llamarApi<PerfilMarcaPersonal>("/api/onboarding/perfil", { token });
  } catch (error) {
    // 404: todavía no se completó el bloque 1 — el wizard arranca vacío. Sesión inválida
    // (401/403) sí corta: ver redirigirSiSesionInvalida en lib/api-cliente.ts.
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    return null;
  }
}

export default async function PaginaOnboarding() {
  const perfilInicial = await obtenerPerfilExistente();

  return (
    <>
      <BarraNavegacion />
      <main className="px-6 py-10">
        <AsistenteOnboarding perfilInicial={perfilInicial} />
      </main>
    </>
  );
}
