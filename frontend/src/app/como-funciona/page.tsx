import Link from "next/link";
import ComoFunciona from "@/components/landing/ComoFunciona";

// Página pública propia (no una sección del landing) — pedido explícito del usuario: el botón
// "Ver cómo funciona" del landing tiene que navegar acá, no scrollear dentro de "/". Ruta pública
// agregada a src/proxy.ts (mismo criterio que "/", "/login" y "/registro").
export default function PaginaComoFunciona() {
  return (
    <div className="bg-primary-deep">
      <div className="flex items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="rounded-md px-3 py-1.5 font-data text-xs font-medium uppercase tracking-wide text-white/80 transition-colors hover:text-white"
        >
          ← Volver
        </Link>
        <Link
          href="/login"
          className="rounded-md px-3 py-1.5 font-data text-xs font-medium uppercase tracking-wide text-white/80 transition-colors hover:text-white"
        >
          Iniciar sesión →
        </Link>
      </div>
      <ComoFunciona />
    </div>
  );
}
