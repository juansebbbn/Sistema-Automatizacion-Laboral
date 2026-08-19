import { NextRequest, NextResponse } from "next/server";
import { NOMBRE_COOKIE_SESION } from "@/lib/auth";

// Protege todas las rutas de la app excepto /login y las de auth: sin cookie de sesión,
// redirige a /login. No valida la firma del JWT acá (eso lo hace el backend en cada request);
// esto es solo una barrera de UX para no mostrar pantallas vacías a un usuario no logueado.
export function proxy(request: NextRequest) {
  const tieneSesion = request.cookies.has(NOMBRE_COOKIE_SESION);
  const esRutaPublica =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/api/auth");

  if (!tieneSesion && !esRutaPublica) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (tieneSesion && request.nextUrl.pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
