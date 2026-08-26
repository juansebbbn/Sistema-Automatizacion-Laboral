import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";

// Pedido del usuario, 26/08/2026: página de referencia con dos ejemplos (input bien completo vs.
// mal completo) linkeada desde el bloque 1 del onboarding. Las imágenes reales todavía no están
// cargadas (public/onboarding/que-hacer.png y que-no-hacer.png) — mientras tanto se muestra un
// placeholder con el mismo tamaño/proporción para no romper el layout cuando se agreguen.
export default function PaginaQueHacerVsQueNoHacer() {
  return (
    <>
      <BarraNavegacion />
      <div className="flex min-h-[calc(100vh-73px)] items-center px-6 py-10">
        <div className="mx-auto w-full max-w-[1400px] space-y-8">
          <div className="text-center">
            <Link
              href="/onboarding"
              className="text-sm font-medium text-shell-muted hover:text-shell-ink"
            >
              ← Volver a Primeros pasos
            </Link>
            <h1 className="mt-2 text-3xl font-semibold text-shell-ink">Qué hacer vs. qué no hacer</h1>
            <p className="mx-auto mt-2 max-w-xl text-shell-muted">
              Dos ejemplos reales para calibrar qué tan completas y específicas tienen que ser tus
              respuestas del onboarding.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-tint px-3 py-1 text-sm font-semibold text-success">
                ✓ Qué hacer
              </span>
              <div className="flex min-h-[70vh] items-center justify-center rounded-lg border border-dashed border-border bg-white p-4 text-center text-sm text-slate-soft">
                Imagen pendiente — ejemplo de inputs bien completos.
              </div>
            </div>

            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                ✗ Qué no hacer
              </span>
              <div className="flex min-h-[70vh] items-center justify-center rounded-lg border border-dashed border-border bg-white p-4 text-center text-sm text-slate-soft">
                Imagen pendiente — ejemplo de inputs completados de forma incorrecta.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
