import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy hacia POST /api/trackers/contactos/importar — reenvía el multipart tal cual (el CSV de
// "Connections.csv" que exporta LinkedIn) sin pasar por JSON.stringify, a diferencia del resto de
// los proxies de este proyecto.
export async function POST(request: NextRequest) {
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const formData = await request.formData();

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/trackers/contactos/importar`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    cache: "no-store",
  });

  const cuerpo = await respuesta.json();
  return NextResponse.json(cuerpo, { status: respuesta.status });
}
