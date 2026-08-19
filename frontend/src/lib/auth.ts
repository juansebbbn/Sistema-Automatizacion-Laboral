import { cookies } from "next/headers";

// Nombre de la cookie httpOnly donde Next.js guarda el JWT — nunca expuesta al JS del cliente
// (documentacion/SPEC.md sección 3). Vida igual a la del token del backend: 7 días.
export const NOMBRE_COOKIE_SESION = "sesion_token";
export const DURACION_COOKIE_SEGUNDOS = 60 * 60 * 24 * 7;

export async function obtenerTokenSesion(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(NOMBRE_COOKIE_SESION)?.value;
}
