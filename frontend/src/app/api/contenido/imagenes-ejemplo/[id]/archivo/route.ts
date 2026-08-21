import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia GET /api/contenido/imagenes-ejemplo/{id}/archivo — sirve el binario tal cual, con
// el mismo content-type que devuelve el backend, para usarse directo como src de un <img>.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();
  if (!token) {
    return new NextResponse(null, { status: 401 });
  }

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/contenido/imagenes-ejemplo/${id}/archivo`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!respuesta.ok) {
    return new NextResponse(null, { status: respuesta.status });
  }

  const datos = await respuesta.arrayBuffer();
  return new NextResponse(datos, {
    status: 200,
    headers: { "Content-Type": respuesta.headers.get("Content-Type") ?? "application/octet-stream" },
  });
}
