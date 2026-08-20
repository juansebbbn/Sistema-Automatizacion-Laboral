# Instrucciones para Claude Code en este repositorio

Este archivo se carga automáticamente al inicio de cualquier sesión de Claude Code en este repo — es la respuesta a la duda registrada en `DUDAS.md` sobre cómo una sesión nueva sabe qué leer para retomar el trabajo.

## Orden de lectura obligatorio al empezar cualquier sesión

1. **`CAMBIOS.md`** (raíz del repo) — backlog de pedidos del usuario. Si hay ítems en "Pendientes", se implementan primero, sin importar en qué etapa del roadmap esté el proyecto (ver `documentacion/SPEC.md` sección 0.8).
2. **`documentacion/PROGRESO.md`** — bitácora técnica. Leer la última entrada para saber qué se hizo en la sesión anterior y qué quedó como "Pendiente / próximos pasos".
3. **`documentacion/SPEC.md`** — especificación técnica de implementación. Es la referencia de qué construir y cómo.
4. **`documentacion/RESEARCH.md`** — el "por qué" detrás de cada decisión de producto. Consultar cuando una decisión de `SPEC.md` no se entienda por sí sola.

## Reglas no negociables (repetidas de `SPEC.md` sección 0, para visibilidad inmediata)

- Todo el código (nombres de variables, funciones, clases, commits, comentarios) va **en español**, salvo convenciones inevitables del framework (`id`, `props`, `useState`, etc.).
- Comentarios explican el **por qué**, no el qué. Javadoc en clases públicas y métodos con lógica de negocio no trivial.
- Commits en español, estilo Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `test:`, `chore:`), en infinitivo, nunca genéricos.
- Cada sesión de trabajo termina actualizando `PROGRESO.md` con el formato de `SPEC.md` sección 0.4.
- **Principio rector no negociable:** el sistema nunca actúa dentro de LinkedIn ni de ninguna otra plataforma de empleo en nombre del usuario. Cero bots, cero scraping masivo, cero sesiones headless. Todo output es para copiar/pegar o ejecutar manualmente. Cualquier pedido que rompa esto no se implementa — se documenta el rechazo en el propio ítem de `CAMBIOS.md`.
- No hardcodear vocabulario específico de una industria (skills, roles) en el código de negocio — texto libre o catálogos configurables.

## Estructura del repo

```
/
├── CLAUDE.md              # este archivo
├── CAMBIOS.md             # backlog de pedidos del usuario — leer PRIMERO
├── documentacion/
│   ├── PROGRESO.md        # bitácora técnica — actualizar cada sesión
│   ├── SPEC.md
│   ├── RESEARCH.md
│   ├── DISENO.md          # sistema de diseño ("Azul Trayectoria") — paleta, tipografía, componentes
│   └── DEPLOY.md          # cómo levantar el proyecto en local y en producción
├── backend/               # Spring Boot (Java 21 + Maven) — incluye Dockerfile
└── frontend/              # Next.js (TypeScript) + Tailwind
```

Nota: en algún momento `SPEC.md`, `RESEARCH.md`, `PROGRESO.md` y `DEPLOY.md` vivieron en la raíz del repo (una entrada vieja de `PROGRESO.md`, del 18/08/2026, documenta ese movimiento) — el usuario los volvió a mover a `documentacion/` el 19/08/2026, así que esa es la ubicación real hoy. `DUDAS.md` ya no existe: sus ítems se incorporaron a `SPEC.md`/`RESEARCH.md` en la sesión inicial del proyecto. Si algún texto viejo dice `SPEC.md` a secas (sin `documentacion/`) o referencia `DUDAS.md`, ajustá mentalmente la ruta — el contenido sigue siendo válido, la ubicación no.

Antes de escribir código nuevo, revisar si la funcionalidad ya está definida en `documentacion/SPEC.md`. Si hace falta una decisión técnica no cubierta ahí, tomarla, implementarla y documentarla en `documentacion/PROGRESO.md`.

Antes de tocar cualquier componente de UI (color, tipografía, botón, card, badge, avatar), revisar `documentacion/DISENO.md` — los tokens ya existen en `frontend/src/app/globals.css` (`@theme`), no hardcodear un hex o una fuente nueva sin pasar primero por ese archivo.
