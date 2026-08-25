"use client";

import { useRef, useState, type ReactNode } from "react";

// Encabezado de columna redimensionable, compartido por las tres tablas de trackers (pedido
// puntual del usuario: "que se puedan estirar para agrandarse"). Cada `<th>` guarda su propio
// ancho — no hace falta levantar el estado a la tabla porque el layout de la tabla es
// `table-layout: fixed`, así que el ancho de cada columna del `<thead>` alcanza para fijar el de
// toda la columna (los `<td>` del `<tbody>` no necesitan su propio ancho).
const ANCHO_MINIMO = 60;

interface Props {
  anchoInicial: number;
  children: ReactNode;
  className?: string;
}

export default function ColumnaRedimensionable({ anchoInicial, children, className = "" }: Props) {
  const [ancho, setAncho] = useState(anchoInicial);
  const arrastre = useRef<{ xInicial: number; anchoInicial: number } | null>(null);

  function iniciarArrastre(evento: React.MouseEvent) {
    evento.preventDefault();
    arrastre.current = { xInicial: evento.clientX, anchoInicial: ancho };

    function alMover(e: MouseEvent) {
      if (!arrastre.current) return;
      const delta = e.clientX - arrastre.current.xInicial;
      setAncho(Math.max(ANCHO_MINIMO, arrastre.current.anchoInicial + delta));
    }
    function alSoltar() {
      arrastre.current = null;
      window.removeEventListener("mousemove", alMover);
      window.removeEventListener("mouseup", alSoltar);
    }
    window.addEventListener("mousemove", alMover);
    window.addEventListener("mouseup", alSoltar);
  }

  return (
    <th
      style={{ width: ancho, minWidth: ANCHO_MINIMO }}
      className={`relative px-3 py-2 ${className}`}
    >
      <span className="block truncate pr-2">{children}</span>
      <div
        onMouseDown={iniciarArrastre}
        role="separator"
        aria-orientation="vertical"
        title="Arrastrá para cambiar el ancho"
        className="absolute right-0 top-0 h-full w-2 cursor-col-resize select-none hover:bg-primary/30 active:bg-primary/40"
      />
    </th>
  );
}
