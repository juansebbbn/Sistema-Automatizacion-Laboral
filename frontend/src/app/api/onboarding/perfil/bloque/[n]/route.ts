import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";
const BLOQUES_VALIDOS = new Set(["1", "2", "3", "4", "5"]);

// Proxy hacia PUT /api/onboarding/perfil/bloque/{n} del backend. Reenvía el body tal cual: la
// validación de cada bloque (SPEC.md sección 6.2) vive en el backend, acá solo se agrega el JWT.
export async function PUT(request: NextRequest, { params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  if (!BLOQUES_VALIDOS.has(n)) {
    return NextResponse.json({ error: "Bloque inválido." }, { status: 400 });
  }

  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const datos = await request.json();

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/onboarding/perfil/bloque/${n}`, {
    method: "PUT",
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
