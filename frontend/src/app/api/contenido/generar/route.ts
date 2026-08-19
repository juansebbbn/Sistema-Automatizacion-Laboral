import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia POST /api/contenido/generar. Cada llamada puede tardar varios segundos (una
// llamada a Claude por formato tildado, cada una con su propio loop de autocrítica — SPEC.md
// sección 8.1) — no hay timeout propio acá, se deja el que traiga fetch por defecto.
export async function POST(request: NextRequest) {
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const datos = await request.json();

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/contenido/generar`, {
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
