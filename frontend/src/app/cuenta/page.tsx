import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";
import BotonCerrarSesion, { IconoCerrarSesion } from "@/components/BotonCerrarSesion";
import { ErrorSesionInvalida, llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type { PerfilMarcaPersonal, UsuarioActual } from "@/lib/tipos";

// Pedido puntual del usuario: el ícono de perfil de la barra dejó de cerrar sesión directo y
// ahora navega acá — "cerrar sesión" pasó a ser un botón propio al lado, en BarraNavegacion.
async function obtenerUsuarioActual(token: string | undefined): Promise<UsuarioActual | null> {
  if (!token) return null;
  try {
    return await llamarApi<UsuarioActual>("/api/auth/yo", { token });
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    throw error;
  }
}

// Mismo patrón que app/onboarding/page.tsx: 404 = todavía no completó el bloque 1, no es un error.
async function obtenerPerfilSiExiste(token: string | undefined): Promise<PerfilMarcaPersonal | null> {
  if (!token) return null;
  try {
    return await llamarApi<PerfilMarcaPersonal>("/api/onboarding/perfil", { token });
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    return null;
  }
}

function formatearFecha(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Campos del perfil con datos — se saltea cualquiera vacío/null en vez de mostrar una fila muerta. */
function camposDelPerfil(perfil: PerfilMarcaPersonal): { etiqueta: string; valor: string }[] {
  const lista = (v: string[] | null): string | null => (v && v.length > 0 ? v.join(", ") : null);
  const candidatos: { etiqueta: string; valor: string | null | undefined }[] = [
    { etiqueta: "Objetivo principal", valor: perfil.objetivoPrincipal },
    { etiqueta: "Rol buscado", valor: perfil.rolBuscado },
    { etiqueta: "Industrias de interés", valor: lista(perfil.industriasInteres) },
    { etiqueta: "Modalidad", valor: perfil.modalidad },
    { etiqueta: "Ubicación", valor: perfil.ubicacion },
    { etiqueta: "Países de interés", valor: lista(perfil.paisesInteres) },
    { etiqueta: "Regiones de interés", valor: lista(perfil.regionesInteres) },
    { etiqueta: "Descripción en una frase", valor: perfil.descripcionUnaFrase },
    { etiqueta: "Pilares de contenido", valor: lista(perfil.pilaresContenido) },
    { etiqueta: "Tono", valor: perfil.tono },
    { etiqueta: "Logros destacados", valor: perfil.logrosDestacados },
    { etiqueta: "Línea roja", valor: perfil.lineaRoja },
    { etiqueta: "Diferenciador", valor: perfil.diferenciador },
    { etiqueta: "Anécdota profesional", valor: perfil.anecdotaProfesional },
    { etiqueta: "Valores no negociables", valor: lista(perfil.valoresNoNegociables) },
    { etiqueta: "Tres palabras", valor: lista(perfil.tresPalabras) },
    { etiqueta: "Referente profesional", valor: perfil.referenteProfesional },
    { etiqueta: "Interés personal", valor: perfil.interesPersonal },
    { etiqueta: "Primer trabajo relevante", valor: perfil.primerTrabajoRelevante },
    { etiqueta: "Percepción a desmentir", valor: perfil.percepcionADesmentir },
    { etiqueta: "Certificaciones / estudios", valor: perfil.certificacionesEstudios },
    {
      etiqueta: "Frecuencia de posteo",
      valor: perfil.frecuenciaPosteoSemanal ? `${perfil.frecuenciaPosteoSemanal} por semana` : null,
    },
    { etiqueta: "Formatos preferidos", valor: lista(perfil.formatosPreferidos) },
  ];
  return candidatos.filter((c): c is { etiqueta: string; valor: string } => Boolean(c.valor));
}

export default async function PaginaCuenta() {
  const token = await obtenerTokenSesion();
  const usuario = await obtenerUsuarioActual(token);
  const perfil = await obtenerPerfilSiExiste(token);
  const campos = perfil ? camposDelPerfil(perfil) : [];

  return (
    <>
      <BarraNavegacion />
      <div className="px-6 py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-shell-ink">Mi cuenta</h1>
            <p className="text-sm text-shell-muted">Datos de tu cuenta en el sistema.</p>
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
            <p className="text-sm text-shell-muted">No se pudo cargar la información de tu cuenta.</p>
          )}

          <div className="space-y-4 rounded-lg border border-border bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Tu perfil de marca personal</h2>
              <Link href="/onboarding" className="text-xs font-medium text-primary hover:underline">
                {perfil ? "Editar" : "Completar"}
              </Link>
            </div>

            {campos.length === 0 ? (
              <p className="text-sm text-slate-soft">
                Todavía no completaste tu perfil — el resto del sistema (auditor, contenido,
                ofertas) lo usa como contexto, así que vale la pena completarlo.
              </p>
            ) : (
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {campos.map((campo) => (
                  <div key={campo.etiqueta}>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-soft">{campo.etiqueta}</dt>
                    <dd className="mt-0.5 text-sm text-ink">{campo.valor}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <BotonCerrarSesion className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 text-sm text-shell-muted transition-colors hover:bg-white/10 hover:text-shell-ink">
            <IconoCerrarSesion className="h-4 w-4" />
            Cerrar sesión
          </BotonCerrarSesion>
        </div>
      </div>
    </>
  );
}
