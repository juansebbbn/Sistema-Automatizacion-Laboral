import { NextRequest, NextResponse } from "next/server";
import { obtenerTokenSesion } from "@/lib/auth";

const URL_BASE_BACKEND = process.env.BACKEND_API_URL ?? "http://localhost:8080";

// Proxy multipart hacia POST /api/networking/contactos/importar. Next.js parsea el multipart
// entrante con request.formData(); se reconstruye un FormData nuevo para reenviarlo al backend
// (no se puede reenviar el body crudo porque el boundary del multipart ya se consumió al leerlo).
export async function POST(request: NextRequest) {
  const token = await obtenerTokenSesion();
  if (!token) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const formularioEntrante = await request.formData();
  const archivo = formularioEntrante.get("archivo");
  if (!(archivo instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo CSV." }, { status: 400 });
  }

  const formularioSaliente = new FormData();
  formularioSaliente.set("archivo", archivo);

  const respuesta = await fetch(`${URL_BASE_BACKEND}/api/networking/contactos/importar`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formularioSaliente,
    cache: "no-store",
  });

  const cuerpo = await respuesta.json();
  return NextResponse.json(cuerpo, { status: respuesta.status });
}
