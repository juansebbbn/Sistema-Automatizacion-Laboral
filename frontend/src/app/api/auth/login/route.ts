import { NextRequest, NextResponse } from "next/server";
import { llamarApi } from "@/lib/api-cliente";
import { DURACION_COOKIE_SEGUNDOS, NOMBRE_COOKIE_SESION } from "@/lib/auth";
import type { RespuestaLogin, SolicitudLogin } from "@/lib/tipos";

// Proxy server-side hacia POST /api/auth/login del backend. El JWT que devuelve el backend
// queda guardado en una cookie httpOnly acá — nunca se le devuelve al JS del navegador
// (documentacion/SPEC.md sección 3).
export async function POST(request: NextRequest) {
  const credenciales = (await request.json()) as SolicitudLogin;

  let respuesta: RespuestaLogin;
  try {
    respuesta = await llamarApi<RespuestaLogin>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credenciales),
    });
  } catch {
    return NextResponse.json({ error: "Email o contraseña incorrectos." }, { status: 401 });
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
