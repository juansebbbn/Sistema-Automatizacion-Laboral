import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia POST /api/empresas/research — dispara el research de una empresa nueva (todavía no
// guardada). Devuelve casi al instante (el research corre async en el backend) — el polling lo
// hace GET /api/empresas/research/{jobId} (ver ./[jobId]/route.ts).
export async function POST(request: NextRequest) {
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const datos = await request.json();

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/empresas/research`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
    cache: "no-store",
  });

  const cuerpo = await respuesta.json();
  return NextResponse.json(cuerpo, { status: respuesta.status });
}
