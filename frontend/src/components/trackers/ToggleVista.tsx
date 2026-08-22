import Link from "next/link";

// Selector de vista compartido por los tres trackers (tablero/tabla, o tablero/agenda en
// Contenido) — vía searchParam en vez de estado de cliente para que la vista elegida sobreviva
// a un refresh de la página (server component arriba decide qué renderizar).
interface Props {
  base: string;
  vistaActual: string;
  opciones: { valor: string; etiqueta: string }[];
}

export default function ToggleVista({ base, vistaActual, opciones }: Props) {
  // Bug real (PROGRESO.md, 22/08/2026): la primera opción de cada tracker usa `valor: ""` (sin
  // query param — es la vista por default), pero cada página normaliza `vistaActual` a un string
  // no vacío también para ese caso ("tablero", "agenda"). Comparar `vistaActual === op.valor` a
  // secas nunca daba `true` para esa primera opción ("tablero" !== ""), así que jamás se pintaba
  // como seleccionada aunque fuera la vista activa. Acá se trata la opción de valor "" como "la
  // que está activa cuando ninguna otra opción con valor real coincide" — no hace falta que este
  // componente sepa cuál es el string normalizado exacto de cada página.
  const coincideOtraOpcion = opciones.some((op) => op.valor !== "" && op.valor === vistaActual);

  return (
    <div className="flex gap-1 rounded-md border border-border bg-white p-1 text-sm">
      {opciones.map((op) => {
        const activo = op.valor === "" ? !coincideOtraOpcion : op.valor === vistaActual;
        return (
          <Link
            key={op.valor}
            href={op.valor ? `${base}?vista=${op.valor}` : base}
            className={`rounded px-3 py-1 ${activo ? "bg-primary text-white" : "text-slate hover:bg-primary-tint"}`}
          >
            {op.etiqueta}
          </Link>
        );
      })}
    </div>
  );
}
