import { NextRequest, NextResponse } from "next/server";
import { NOMBRE_COOKIE_SESION } from "@/lib/auth";

// Se llega acá cuando el backend devuelve 401/403 (JWT inválido o vencido, o el usuario ya no
// existe) — a diferencia de /api/auth/logout (que dispara el propio usuario desde el botón),
// esto lo dispara el servidor apenas detecta la sesión rota (ver ErrorSesionInvalida en
// lib/api-cliente.ts). Si no se borra la cookie acá, proxy.ts la sigue viendo presente y rebota
// de vuelta a "/" en un loop infinito al pisar /login.
export async function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "?motivo=sesion_vencida";

  const res = NextResponse.redirect(url);
  res.cookies.delete(NOMBRE_COOKIE_SESION);
  return res;
}
