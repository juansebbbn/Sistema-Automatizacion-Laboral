import type { NoticiaEmpresa } from "@/lib/tipos";

/** Noticias del research más reciente de la empresa — no se muestra la sección si nunca se investigó o no encontró nada. */
export default function SeccionNoticias({ noticias }: { noticias: NoticiaEmpresa[] }) {
  if (noticias.length === 0) return null;

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-ink">Noticias recientes</h2>
      <ul className="space-y-3">
        {noticias.map((noticia, i) => (
          <li key={i} className="text-sm">
            {noticia.url ? (
              <a href={noticia.url} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                {noticia.titulo}
              </a>
            ) : (
              <span className="font-medium text-ink">{noticia.titulo}</span>
            )}
            {noticia.fecha && <span className="ml-2 text-xs text-slate-soft">{noticia.fecha}</span>}
            {noticia.resumen && <p className="mt-0.5 text-slate">{noticia.resumen}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
