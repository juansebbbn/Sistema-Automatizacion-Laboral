import Link from "next/link";

interface Props {
  titulo: string;
  cantidad: number;
  descripcion: string;
  href: string;
  colorClaseTexto: string;
  colorClaseFondo: string;
}

// Box resumen de cada uno de los 4 trackers en /seguimiento (CAMBIOS.md, 27/08/2026).
export default function TarjetaTracker({
  titulo,
  cantidad,
  descripcion,
  href,
  colorClaseTexto,
  colorClaseFondo,
}: Props) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-2 rounded-lg border border-border bg-white p-5 shadow-sm transition-colors hover:border-primary"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-ink">{titulo}</p>
        <span className={`rounded-full ${colorClaseFondo} px-2 py-0.5 text-xs font-semibold ${colorClaseTexto}`}>
          {cantidad}
        </span>
      </div>
      <p className="text-xs text-slate-soft">{descripcion}</p>
    </Link>
  );
}
