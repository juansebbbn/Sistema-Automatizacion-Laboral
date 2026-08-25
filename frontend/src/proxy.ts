import { NextRequest, NextResponse } from "next/server";
import { NOMBRE_COOKIE_SESION } from "@/lib/auth";

// Protege todas las rutas de la app excepto "/", /login, /registro, /como-funciona y las de auth:
// sin cookie de sesión, redirige a /login. No valida la firma del JWT acá (eso lo hace el backend
// en cada request); esto es solo una barrera de UX para no mostrar pantallas vacías a un usuario
// no logueado.
//
// CAMBIOS.md (20/08/2026): "/" pasa a ser el landing público (antes redirigía directo a
// /onboarding) — un visitante sin sesión tiene que poder verlo. Un usuario ya logueado que entra
// a "/" (o vuelve a pisar /login o /registro) va directo a /onboarding, igual que antes.
//
// /como-funciona (pedido posterior): página pública propia a la que navega el botón "Ver cómo
// funciona" del landing — a diferencia de "/"/login/registro, un usuario ya logueado que la visita
// a propósito no se redirige a ningún lado (no tiene sentido bloquearle contenido informativo).
export function proxy(request: NextRequest) {
  const tieneSesion = request.cookies.has(NOMBRE_COOKIE_SESION);
  const esPaginaDeAcceso =
    request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/registro");
  const esLanding = request.nextUrl.pathname === "/";
  const esComoFunciona = request.nextUrl.pathname.startsWith("/como-funciona");
  const esRutaPublica =
    esPaginaDeAcceso || esLanding || esComoFunciona || request.nextUrl.pathname.startsWith("/api/auth");

  if (!tieneSesion && !esRutaPublica) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (tieneSesion && (esPaginaDeAcceso || esLanding)) {
    const url = request.nextUrl.clone();
    url.pathname = "/onboarding";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // logos-plataformas: logos de las fuentes de ofertas que se muestran en el landing público
  // ("/") — un visitante sin sesión tiene que poder cargarlos igual que el resto del landing.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logos-plataformas).*)"],
};
