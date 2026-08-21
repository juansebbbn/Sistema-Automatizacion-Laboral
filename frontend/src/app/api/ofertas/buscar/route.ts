import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia GET /api/ofertas/buscar — antes la buscaba directo el server component de la
// página (llamarApi), pero el botón "Buscar" ahora es una acción explícita del cliente
// (CAMBIOS.md, 21/08/2026: se saca el "Filtrar" automático al cargar la página), así que hace
// falta este proxy para que el fetch del lado del cliente pueda mandar el JWT.
export async function GET(request: NextRequest) {
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const query = request.nextUrl.searchParams.toString();

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/ofertas/buscar?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  const cuerpo = await respuesta.json();
  return NextResponse.json(cuerpo, { status: respuesta.status });
}
