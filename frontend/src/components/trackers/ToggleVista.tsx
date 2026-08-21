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
  return (
    <div className="flex gap-1 rounded-md border border-border bg-white p-1 text-sm">
      {opciones.map((op) => (
        <Link
          key={op.valor}
          href={op.valor ? `${base}?vista=${op.valor}` : base}
          className={`rounded px-3 py-1 ${vistaActual === op.valor ? "bg-primary text-white" : "text-slate hover:bg-primary-tint"}`}
        >
          {op.etiqueta}
        </Link>
      ))}
    </div>
  );
}
