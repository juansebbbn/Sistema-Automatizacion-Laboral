import BarraNavegacion from "@/components/BarraNavegacion";
import BotonCerrarSesion, { IconoCerrarSesion } from "@/components/BotonCerrarSesion";
import { ErrorSesionInvalida, llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { UsuarioActual } from "@/lib/tipos";

// Pedido puntual del usuario: el ícono de perfil de la barra dejó de cerrar sesión directo y
// ahora navega acá — "cerrar sesión" pasó a ser un botón propio al lado, en BarraNavegacion.
async function obtenerUsuarioActual(): Promise<UsuarioActual | null> {
  const token = await obtenerTokenSesion();
  if (!token) return null;

  try {
    return await llamarApi<UsuarioActual>("/api/auth/yo", { token });
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    throw error;
  }
}

function formatearFecha(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function PaginaCuenta() {
  const usuario = await obtenerUsuarioActual();

  return (
    <>
      <BarraNavegacion />
      <div className="px-6 py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-ink">Mi cuenta</h1>
            <p className="text-sm text-slate-soft">Datos de tu cuenta en el sistema.</p>
          </div>

          {usuario ? (
            <div className="space-y-4 rounded-lg border border-border bg-white p-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-soft">Email</p>
                <p className="text-sm text-ink">{usuario.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-soft">Miembro desde</p>
                <p className="text-sm text-ink">{formatearFecha(usuario.creadoEn)}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-soft">No se pudo cargar la información de tu cuenta.</p>
          )}

          <BotonCerrarSesion className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-slate-soft transition-colors hover:bg-primary-tint hover:text-primary">
            <IconoCerrarSesion className="h-4 w-4" />
            Cerrar sesión
          </BotonCerrarSesion>
        </div>
      </div>
    </>
  );
}
