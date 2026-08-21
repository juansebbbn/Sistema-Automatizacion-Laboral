import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia POST /api/trackers/contactos/{id}/mensaje-reconexion — generación con IA (capa
// extra opcional sobre el tracker, CAMBIOS.md 20/08/2026). Preserva el status (503 sin
// ANTHROPIC_API_KEY) para que la ficha muestre el mensaje correcto.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const datos = await request.json().catch(() => ({}));

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/trackers/contactos/${id}/mensaje-reconexion`, {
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
