"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Fade suave entre pantallas (CAMBIOS.md, 21/08/2026) — usar el pathname como key hace que React
// desmonte y vuelva a montar este div en cada navegación, así la animación CSS de
// ".transicion-pagina" (globals.css) arranca de nuevo en cada pantalla en vez de una sola vez al
// cargar la app. CSS puro a propósito, sin sumar Framer Motion ni otra librería de animación.
export default function TransicionPagina({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="transicion-pagina">
      {children}
    </div>
  );
}
