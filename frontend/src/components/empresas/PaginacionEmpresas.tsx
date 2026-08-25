import Link from "next/link";

interface Props {
  pagina: number;
  totalPaginas: number;
  busqueda: string;
}

function href(pagina: number, busqueda: string): string {
  const parametros = new URLSearchParams();
  if (busqueda) parametros.set("busqueda", busqueda);
  if (pagina > 0) parametros.set("pagina", String(pagina));
  const query = parametros.toString();
  return `/empresas${query ? `?${query}` : ""}`;
}

export default function PaginacionEmpresas({ pagina, totalPaginas, busqueda }: Props) {
  if (totalPaginas <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-4 text-sm">
      {pagina > 0 ? (
        <Link href={href(pagina - 1, busqueda)} className="text-primary hover:underline">
          ← Anterior
        </Link>
      ) : (
        <span className="text-slate-soft">← Anterior</span>
      )}
      <span className="text-slate-soft">
        Página {pagina + 1} de {totalPaginas}
      </span>
      {pagina + 1 < totalPaginas ? (
        <Link href={href(pagina + 1, busqueda)} className="text-primary hover:underline">
          Siguiente →
        </Link>
      ) : (
        <span className="text-slate-soft">Siguiente →</span>
      )}
    </div>
  );
}
