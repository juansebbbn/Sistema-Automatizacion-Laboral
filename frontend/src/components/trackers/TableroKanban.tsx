// Tablero por etapa/estado compartido por los tres trackers (CAMBIOS.md, 20/08/2026) — la base
// técnica coherente que pidió el usuario: cada tracker define sus columnas y cómo se renderiza
// cada card, pero la grilla y el agrupado son un solo componente en vez de repetirlo 3 veces.
interface Columna {
  valor: string;
  etiqueta: string;
}

interface Props<T> {
  columnas: Columna[];
  items: T[];
  obtenerEtapa: (item: T) => string;
  obtenerId: (item: T) => string;
  renderCard: (item: T) => React.ReactNode;
}

export default function TableroKanban<T>({ columnas, items, obtenerEtapa, obtenerId, renderCard }: Props<T>) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {columnas.map((columna) => {
        const deLaColumna = items.filter((item) => obtenerEtapa(item) === columna.valor);
        return (
          <div key={columna.valor} className="min-w-0 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-shell-muted">
              {columna.etiqueta} ({deLaColumna.length})
            </h3>
            <div className="space-y-2">
              {deLaColumna.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/20 px-3 py-4 text-center text-xs text-shell-muted">
                  Vacío
                </p>
              ) : (
                deLaColumna.map((item) => <div key={obtenerId(item)}>{renderCard(item)}</div>)
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
