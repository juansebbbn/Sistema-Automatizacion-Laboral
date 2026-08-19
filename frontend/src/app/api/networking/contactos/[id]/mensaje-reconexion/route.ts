import { NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/networking/contactos/${id}/mensaje-reconexion`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  const cuerpo = await respuesta.json();
  return NextResponse.json(cuerpo, { status: respuesta.status });
}
