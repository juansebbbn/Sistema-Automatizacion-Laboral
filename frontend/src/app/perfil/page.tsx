import BarraNavegacion from "@/components/BarraNavegacion";
import BarraLateralSeccion from "@/components/BarraLateralSeccion";
import FormularioAuditoria from "@/components/auditor/FormularioAuditoria";
import { llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import { ENLACES_PERFIL } from "@/lib/navegacion-secciones";
import type { AuditoriaRespuesta } from "@/lib/tipos";

function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });
}

// Auditor de perfil multi-plataforma (documentacion/SPEC.md sección 7). El historial completo
// pasó a /perfil/historial (CAMBIOS.md, 21/08/2026) — acá se sigue trayendo server-side (mismo
// patrón de auth guard que el resto de los módulos) pero solo se muestra la última corrida como
// referencia rápida. El botón a esa página pasó a la barra lateral (CAMBIOS.md, 21/08/2026).
export default async function PaginaAuditorPerfil() {
  const token = await obtenerTokenSesion();
  let historial: AuditoriaRespuesta[];
  try {
    historial = await llamarApi<AuditoriaRespuesta[]>("/api/auditor/perfil/historial", { token });
  } catch (error) {
    redirigirSiSesionInvalida(error);
  }
  const ultima = historial[0];

  return (
    <>
      <BarraNavegacion />
      <div className="flex flex-col gap-6 px-6 py-10 lg:flex-row lg:gap-8">
        <BarraLateralSeccion enlaces={ENLACES_PERFIL} />
        <main className="min-w-0 flex-1">
          <div className="max-w-4xl space-y-10">
            <div>
              <h1 className="text-2xl font-semibold text-shell-ink">Auditor de perfil</h1>
              <p className="mt-2 text-shell-muted">
                Elegí la plataforma y el campo, pegá lo que tenés hoy, y recibí una evaluación con
                sugerencia lista para pegar — vos decidís si la aplicás. Repetible en cualquier
                momento: cada corrida queda en el historial.
              </p>
              {ultima && (
                <p className="mt-2 text-xs text-shell-muted">
                  Última: {ultima.plataforma} · {ultima.campo} · {formatearFecha(ultima.fechaAuditoria)}
                </p>
              )}
            </div>

            <FormularioAuditoria />
          </div>
        </main>
      </div>
    </>
  );
}
