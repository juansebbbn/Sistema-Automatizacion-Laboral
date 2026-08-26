import BarraNavegacion from "@/components/BarraNavegacion";

// Pedido puntual del usuario: icono de notificaciones en la barra que lleve acá, "todavía no hay
// nada" — placeholder de solo lectura, sin datos ni endpoint propio (no hay ningún módulo de
// notificaciones en documentacion/SPEC.md todavía). A diferencia de perfil/networking/teoria/etc.
// no lleva BarraLateralSeccion: esa barra es para navegar entre sub-páginas de un módulo, y esta
// página no tiene ninguna todavía.
export default function PaginaNotificaciones() {
  return (
    <>
      <BarraNavegacion />
      <div className="px-6 py-10">
        <div className="mx-auto max-w-2xl space-y-2">
          <h1 className="text-2xl font-semibold text-shell-ink">Notificaciones</h1>
          <p className="text-sm text-shell-muted">Todavía no hay notificaciones.</p>
        </div>
      </div>
    </>
  );
}
