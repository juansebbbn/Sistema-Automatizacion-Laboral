// Enlaces de la barra lateral de cada sección (CAMBIOS.md, 21/08/2026) — un solo lugar para que
// la página principal y sus sub-páginas (historial, imágenes de ejemplo, analizar, etc.) muestren
// exactamente la misma navegación en vez de repetirla suelta en cada archivo y arriesgar que se
// desincronicen. Reemplaza el patrón de "← Volver a X": se navega con la barra, nunca hacia atrás.
// Pedido puntual (22/08/2026): se sacó "Imágenes de ejemplo" del listado — la página
// (app/contenido/imagenes-ejemplo/page.tsx) sigue existiendo y funcionando tal cual, solo dejó de
// estar linkeada desde la barra lateral de la sección.
export const ENLACES_CONTENIDO = [
  { href: "/contenido", etiqueta: "Generador" },
  { href: "/contenido/tracker", etiqueta: "Seguimiento" },
  { href: "/contenido/historial", etiqueta: "Historial" },
];

export const ENLACES_PERFIL = [
  { href: "/perfil", etiqueta: "Auditor" },
  { href: "/perfil/historial", etiqueta: "Historial" },
];

// CAMBIOS.md (21/08/2026): los trackers dejaron de tener su propia sección — el de candidaturas
// vive acá, dentro de Ofertas (el de contenido vive en ENLACES_CONTENIDO, el de contactos pasó a
// ser el módulo Networking).
export const ENLACES_OFERTAS = [
  { href: "/ofertas", etiqueta: "Buscar ofertas" },
  { href: "/ofertas/analizar", etiqueta: "Analizar oferta puntual" },
  { href: "/ofertas/candidaturas", etiqueta: "Ver candidaturas" },
];

// CAMBIOS.md (21/08/2026): Networking separa la carga de contactos (alta manual + import de CSV)
// del tracker (tablero/tabla de seguimiento) — dos pasos distintos del mismo flujo, cada uno con
// su propia página en vez de compartir una sola pantalla larga.
export const ENLACES_NETWORKING = [
  { href: "/networking/tracker", etiqueta: "Seguimiento" },
  { href: "/networking", etiqueta: "Carga de contactos" },
];

// Módulo "Empresas" — tracker de empresas + mapa (CAMBIOS.md, 26/08/2026: el mapa por ahora solo
// muestra el mapa en sí, sin datos cargados — próxima etapa suma empresas de software por ciudad).
export const ENLACES_EMPRESAS = [
  { href: "/empresas", etiqueta: "Tracker" },
  { href: "/empresas/mapa", etiqueta: "Mapa" },
];

// Categorías de teoría (documentacion/SPEC.md sección 11.3) — única fuente de verdad, usada tanto
// para armar ENLACES_TEORIA (anclas de la barra lateral) como para agrupar los conceptos en
// app/teoria/page.tsx, así ambos no se desincronizan entre sí.
// CAMBIOS.md (21/08/2026): un intento anterior de usar anclas por categoría se revirtió porque el
// clic no cambiaba nada visible en la barra (BarraLateralSeccion solo resaltaba por
// pathname === href exacto, y un hash no cambia el pathname). Ahora BarraLateralSeccion trackea el
// hash activo (scroll-spy + clic con scroll suave), así que las anclas vuelven a listarse acá.
//
// Pedido puntual (22/08/2026): se sacaron "Búsqueda estratégica" y "Bienestar en la búsqueda" del
// listado — nunca tuvieron contenido curado (`conceptos_teoricos` no tiene ninguna fila con esas
// categorías, confirmado contra la base real) y quedaban siempre como secciones vacías tanto en
// la barra lateral como en la página. El enum `categoria` de la tabla no se tocó — si en algún
// momento se cura contenido real para esas dos, alcanza con volver a agregarlas acá.
export const CATEGORIAS_TEORIA: { valor: string; etiqueta: string }[] = [
  { valor: "empleabilidad", etiqueta: "Empleabilidad" },
  { valor: "marca_personal", etiqueta: "Marca personal" },
  { valor: "networking", etiqueta: "Networking" },
];

export const ENLACES_TEORIA = CATEGORIAS_TEORIA.map((categoria) => ({
  href: `/teoria#${categoria.valor}`,
  etiqueta: categoria.etiqueta,
}));
