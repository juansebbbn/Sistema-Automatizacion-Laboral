# DISEÑO.md — Identidad visual "Azul Trayectoria"

> Pedido en `CAMBIOS.md` (20/08/2026): "refactorizar la UI con una estética inspirada en LinkedIn: profesional, confiable, orientada a datos y relaciones profesionales, pero sin copiar literalmente sus componentes." Este documento es la referencia de diseño — cualquier componente nuevo se construye a partir de estos tokens, no de colores/fuentes sueltos.

El plan completo se revisó primero como artefacto visual (paleta + tipografía en vivo + mockup de layout) antes de tocar código. Este archivo es la versión escrita de ese plan, ya aprobado e implementado.

---

## 1. Paleta — 6 colores

| Token (CSS / Tailwind) | Hex | Uso |
|---|---|---|
| `--color-primary` / `bg-primary`, `text-primary` | `#1D4E8C` | Azul Trayectoria — primario. Botones filled, links, sección activa de la nav, foco. |
| `--color-primary-dark` / `bg-primary-dark` | `#153A69` | Hover/pressed sobre el primario. |
| `--color-primary-tint` / `bg-primary-tint` | `#E7EFF8` | Fondo de avatares, hover de botones outline, hover de filas/links. |
| `--color-ink` / `text-ink` | `#16202C` | Texto principal — nombres, títulos, contenido. |
| `--color-slate` / `text-slate` | `#5C6B7A` | Metadata secundaria — cargo, ubicación, descripciones cortas. |
| `--color-slate-soft` / `text-slate-soft` | `#8592A0` | Texto terciario — placeholders, estados vacíos, labels de tabla. |
| `--color-canvas` / `bg-canvas` | `#F5F6F8` | Fondo de página. Las cards quedan en blanco puro (`bg-white`) sobre este canvas. |
| `--color-border` / `border-border` | `#E1E4E8` | Borde de cards (hairline 1px). |

Colores de estado, **separados del acento de marca a propósito** (nunca se usa `primary` para un badge de estado — mezclar acento de marca y semántica de estado le saca significado a los dos):

| Token | Hex | Uso |
|---|---|---|
| `--color-success` / `text-success` | `#1B7A4C` | Badge positivo — alta prioridad, candidatura avanzando. |
| `--color-success-tint` / `bg-success-tint` | `#E5F3EB` | Fondo del badge success. |
| `--color-amber` / `text-amber` | `#9A6B12` | Badge de atención — prioridad media, esperando respuesta. |
| `--color-amber-tint` / `bg-amber-tint` | `#FBF1DD` | Fondo del badge warning. |

Acentos de identidad de los tres trackers (`CAMBIOS.md`, 20/08/2026) — **no son colores de estado**, son el "de un vistazo, ¿en qué tracker estoy?" de cada uno. Contactos reusa `--color-primary` (es el tracker de relaciones, el azul ya representa eso en toda la app); Candidaturas y Contenido tienen tono propio, elegido para no chocar entre sí ni con el verde/ámbar de estado de arriba:

| Token | Hex | Uso |
|---|---|---|
| `--color-candidaturas` / `text-candidaturas`, `bg-candidaturas` | `#0F7A6B` | Acento del tracker Candidaturas — badge de sección, botones primarios del módulo, número "activas" del resumen. |
| `--color-candidaturas-tint` / `bg-candidaturas-tint` | `#E3F2F0` | Fondo del badge de sección de Candidaturas. |
| `--color-contenido` / `text-contenido`, `bg-contenido` | `#6B4A99` | Acento del tracker Contenido — badge de sección, botones primarios del módulo, pill de estado en la agenda. |
| `--color-contenido-tint` / `bg-contenido-tint` | `#EFE9F6` | Fondo del badge de sección de Contenido. |

### Por qué no es el azul de LinkedIn

`#0A66C2` (LinkedIn) es H210° S90% L40% — muy saturado y luminoso, lee "red social". `#1D4E8C` (acá) es H214° S64% L33% — mismo matiz general, pero bajado en saturación y luminosidad: un azul más denso, más "asesor editorial" que "plataforma social". El fondo tampoco es el `#F3F2EF` literal de LinkedIn (que tiene sesgo cálido/beige) — `#F5F6F8` tiene sesgo frío, coherente con el resto de la paleta en vez de un gris genérico sin relación con los demás tokens.

---

## 2. Tipografía — 3 roles

| Rol | Fuente | Peso | Uso |
|---|---|---|---|
| Display / identidad | **Libre Franklin** | 600–800 | `h1`, `h2`, `h3`, nombres, marca en la nav. Herencia Franklin Gothic — sólida, carácter editorial, no genérica tipo Inter. |
| Cuerpo / UI | **IBM Plex Sans** | 400–500 | Párrafos, formularios, labels, botones, metadata. Diseñada por IBM para productos densos en datos — muy legible en tamaños chicos. |
| Datos | **IBM Plex Mono** | 500–600 | Scores, fechas, contadores, cifras tabulares (`font-data` + `tabular-nums`). Refuerza "orientado a datos" sin agregar iconos. |

Implementación: `frontend/src/app/layout.tsx` carga las tres con `next/font/google` (`variable: "--font-display" | "--font-body" | "--font-data"`). `globals.css` fija `h1/h2/h3` a `--font-display` y `body` a `--font-body` una sola vez — ningún componente le pone `font-family` a mano.

---

## 3. Layout y componentes clave

- **Nav superior fija**: blanca, marca a la izquierda (`marca·personal`, en display + `text-primary`), links en el centro/izquierda, sección activa con `bg-primary text-white` (nunca negro). Menú hamburguesa `<768px` (`components/BarraNavegacion.tsx`).
- **Cards**: `rounded-lg border border-border bg-white shadow-sm`, jerarquía de 3 niveles cuando aplica — header (avatar + nombre + metadata) → cuerpo → acciones. Hover sutil: `hover:border-primary/40 hover:shadow-md`, sin desplazamiento ni animación.
- **Botones**:
  - *Filled* (acción primaria): `bg-primary text-white hover:bg-primary-dark`.
  - *Outline* (acción secundaria): `border border-primary text-primary hover:bg-primary-tint` — borde visible siempre, no solo al hover.
- **Avatares** (`components/Avatar.tsx`): círculo con iniciales sobre `bg-primary-tint`/`text-primary` — los contactos vienen del `Connections.csv` de LinkedIn, que no trae fotos, así que iniciales es la única opción real, no una elección estética de mínimo esfuerzo. Dos tamaños (`sm`/`md`).
- **Badges** (`components/Badge.tsx`): pill (`rounded-full`) con tono `success` / `warning` / `neutral` — nunca `primary`. Usados en prioridad de contacto (`TablaContactos`, `FichaContacto`) y estado de candidatura (`FichaCandidatura`).
- **Foco visible**: regla global en `globals.css` (`a:focus-visible, button:focus-visible, select:focus-visible`) — `outline: 2px solid var(--color-primary)`. Una sola regla en vez de repetir clases de ring en cada botón/link de la app.
- **Radios**: 6–10px en cards/botones/inputs. Círculo completo (`rounded-full`) solo en avatares y badges, por función, no por estilo.
- **Sombra**: `shadow-sm` de Tailwind (`0 1px 2px rgb(0 0 0 / 0.05)`) en reposo, crece apenas a `shadow-md` en hover — nunca difusa.

## Qué se evitó (reglas del pedido original)

- Sin gradientes ni paleta oscura tipo SaaS genérico.
- Sin sombras difusas ni radios exagerados.
- Sin layout centrado/simétrico tipo landing — todo alineado a la izquierda, formato de herramienta de trabajo.
- Sin iconografía decorativa ni ilustraciones — los únicos símbolos son funcionales (✕/☰ del menú mobile, ✓ del indicador de progreso).
- Modo oscuro automático del navegador desactivado (`color-scheme: light` en `globals.css`) — la app tiene un único tema, deliberado, no dos temas a medio terminar.

## Antes de agregar un color o una fuente nueva

Revisar esta tabla primero. Si hace falta un tono que no está acá (por ejemplo, un cuarto color de estado), agregarlo como token en `@theme` de `globals.css` y documentarlo acá — nunca como un hex suelto en un componente.
