import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia GET /api/contenido/imagenes-ejemplo?formato=X — lista la carpeta compartida de ese
// formato (curada a mano por el desarrollador, sin upload desde la app — CAMBIOS.md 21/08/2026).
export async function GET(request: NextRequest) {
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const formato = request.nextUrl.searchParams.get("formato") ?? "";

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/contenido/imagenes-ejemplo?formato=${encodeURIComponent(formato)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  const cuerpo = await respuesta.json();
  return NextResponse.json(cuerpo, { status: respuesta.status });
}
