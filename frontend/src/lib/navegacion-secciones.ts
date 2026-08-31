// Enlaces de la barra lateral de cada sección (CAMBIOS.md, 21/08/2026) — un solo lugar para que
// la página principal y sus sub-páginas (historial, imágenes de ejemplo, analizar, etc.) muestren
// exactamente la misma navegación en vez de repetirla suelta en cada archivo y arriesgar que se
// desincronicen. Reemplaza el patrón de "← Volver a X": se navega con la barra, nunca hacia atrás.
// Pedido puntual (22/08/2026): se sacó "Imágenes de ejemplo" del listado — la página
// (app/contenido/imagenes-ejemplo/page.tsx) sigue existiendo y funcionando tal cual, solo dejó de
// estar linkeada desde la barra lateral de la sección.
export const ENLACES_CONTENIDO = [
  { href: "/contenido", etiqueta: "Generador" },
  { href: "/contenido/historial", etiqueta: "Historial" },
];

export const ENLACES_PERFIL = [
  { href: "/perfil", etiqueta: "Auditor" },
  { href: "/perfil/historial", etiqueta: "Historial" },
];

// Sección "Contactos" (CAMBIOS.md, 27/08/2026) — /networking solo tenía la carga de CSV desde que
// el tracker se mudó a /seguimiento/contactos, y no tenía barra lateral propia. Se agrega acá junto
// con "Analizar contacto" (perfil pegado + guía de búsqueda, ver FormularioAnalizarContacto).
export const ENLACES_CONTACTOS = [
  { href: "/networking", etiqueta: "Carga de contactos" },
  { href: "/networking/analizar", etiqueta: "Analizar contacto" },
];

export const ENLACES_OFERTAS = [
  { href: "/ofertas", etiqueta: "Buscar ofertas" },
  { href: "/ofertas/analizar", etiqueta: "Analizar oferta puntual" },
];

// Sección "Seguimiento" (CAMBIOS.md, 27/08/2026) — junta los 4 trackers que antes vivían
// repartidos en Ofertas (candidaturas), Contenido, Networking (contactos) y Empresas, más el
// resumen con la agenda combinada de "Próximas acciones". Empresas y Networking quedaron con un
// solo ítem cada uno (mapa / carga de contactos) y perdieron su sidebar.
export const ENLACES_SEGUIMIENTO = [
  { href: "/seguimiento", etiqueta: "Resumen" },
  { href: "/seguimiento/candidaturas", etiqueta: "Candidaturas" },
  { href: "/seguimiento/contenido", etiqueta: "Contenido" },
  { href: "/seguimiento/contactos", etiqueta: "Contactos" },
  { href: "/seguimiento/empresas", etiqueta: "Empresas" },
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
