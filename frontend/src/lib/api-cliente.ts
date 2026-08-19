// Wrapper de fetch hacia el backend Java. Pensado para usarse SIEMPRE del lado del servidor
// (route handlers, server components) — el JWT nunca debe llegar al JS que corre en el browser
// (ver documentacion/SPEC.md sección 3, fila "Frontend").

import { redirect } from "next/navigation";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

interface OpcionesLlamadaApi extends RequestInit {
  token?: string;
}

/**
 * El backend devolvió 401/403: el JWT de la cookie es inválido o venció (7 días, SPEC.md sección
 * 3) o el usuario al que pertenecía ya no existe. Se distingue de otros errores HTTP porque el
 * llamador (page.tsx o route handler) tiene que reaccionar limpiando la sesión, no mostrando un
 * mensaje de error genérico — ver `app/api/auth/sesion-invalida/route.ts`.
 */
export class ErrorSesionInvalida extends Error {
  constructor(path: string) {
    super(`Sesión inválida o vencida al llamar a ${path}`);
    this.name = "ErrorSesionInvalida";
  }
}

/**
 * Llama a un endpoint del backend. Si se pasa `token`, lo agrega como header Authorization Bearer.
 * Lanza un Error con el status HTTP si la respuesta no es 2xx, para que el llamador decida cómo
 * mostrar el problema en la UI (o `ErrorSesionInvalida` puntualmente en 401/403).
 */
export async function llamarApi<T>(path: string, opciones: OpcionesLlamadaApi = {}): Promise<T> {
  const { token, headers, ...resto } = opciones;

  const respuesta = await fetch(`${URL_BASE_BACKEND}${path}`, {
    ...resto,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: "no-store",
  });

  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new ErrorSesionInvalida(path);
  }

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al llamar a ${path}`);
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  return respuesta.json() as Promise<T>;
}

/**
 * Único punto donde cada page.tsx que llama a `llamarApi` directo (sin su propio try/catch de
 * negocio, como sí hace onboarding con el 404 de "perfil no creado") reacciona a una sesión rota:
 * redirige a la ruta que limpia la cookie httpOnly, en vez de dejar que Next.js muestre la
 * pantalla de error genérica (CAMBIOS.md, 19/08/2026 — antes cualquier 401/403 tiraba abajo la
 * página completa). Cualquier otro error se re-lanza tal cual: no es este el lugar para ocultar
 * bugs reales del backend.
 */
export function redirigirSiSesionInvalida(error: unknown): never {
  if (error instanceof ErrorSesionInvalida) {
    redirect("/api/auth/sesion-invalida");
  }
  throw error;
}
