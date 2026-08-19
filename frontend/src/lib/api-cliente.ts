// Wrapper de fetch hacia el backend Java. Pensado para usarse SIEMPRE del lado del servidor
// (route handlers, server components) — el JWT nunca debe llegar al JS que corre en el browser
// (ver documentacion/SPEC.md sección 3, fila "Frontend").

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

interface OpcionesLlamadaApi extends RequestInit {
  token?: string;
}

/**
 * Llama a un endpoint del backend. Si se pasa `token`, lo agrega como header Authorization Bearer.
 * Lanza un Error con el status HTTP si la respuesta no es 2xx, para que el llamador decida cómo
 * mostrar el problema en la UI.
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

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al llamar a ${path}`);
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  return respuesta.json() as Promise<T>;
}
