import { NextRequest, NextResponse } from "next/server";
import { llamarApi } from "@/lib/api-cliente";
import { DURACION_COOKIE_SEGUNDOS, NOMBRE_COOKIE_SESION } from "@/lib/auth";
import type { RespuestaLogin, SolicitudRegistro } from "@/lib/tipos";

// Proxy server-side hacia POST /api/auth/registro del backend (CAMBIOS.md, 19/08/2026 —
// multi-usuario). Igual que el login, el JWT que devuelve el backend (auto-login) queda guardado
// acá en la cookie httpOnly — nunca llega al JS del navegador (documentacion/SPEC.md sección 3).
export async function POST(request: NextRequest) {
  const datos = (await request.json()) as SolicitudRegistro;

  let respuesta: RespuestaLogin;
  try {
    respuesta = await llamarApi<RespuestaLogin>("/api/auth/registro", {
      method: "POST",
      body: JSON.stringify(datos),
    });
  } catch (excepcion) {
    const mensaje = excepcion instanceof Error && excepcion.message.includes("409")
      ? "Ya existe una cuenta con ese email."
      : "No se pudo completar el registro. Revisá los datos e intentá de nuevo.";
    return NextResponse.json({ error: mensaje }, { status: 400 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(NOMBRE_COOKIE_SESION, respuesta.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_COOKIE_SEGUNDOS,
  });
  return res;
}
