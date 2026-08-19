# Instrucciones para Claude Code en este repositorio

Este archivo se carga automáticamente al inicio de cualquier sesión de Claude Code en este repo — es la respuesta a la duda registrada en `DUDAS.md` sobre cómo una sesión nueva sabe qué leer para retomar el trabajo.

## Orden de lectura obligatorio al empezar cualquier sesión

1. **`CAMBIOS.md`** (raíz del repo) — backlog de pedidos del usuario. Si hay ítems en "Pendientes", se implementan primero, sin importar en qué etapa del roadmap esté el proyecto (ver `SPEC.md` sección 0.8).
2. **`PROGRESO.md`** (raíz del repo) — bitácora técnica. Leer la última entrada para saber qué se hizo en la sesión anterior y qué quedó como "Pendiente / próximos pasos".
3. **`SPEC.md`** (raíz del repo) — especificación técnica de implementación. Es la referencia de qué construir y cómo.
4. **`RESEARCH.md`** (raíz del repo) — el "por qué" detrás de cada decisión de producto. Consultar cuando una decisión de `SPEC.md` no se entienda por sí sola.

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
├── CLAUDE.md       # este archivo
├── PROGRESO.md      # bitácora técnica — actualizar cada sesión
├── CAMBIOS.md        # backlog de pedidos del usuario — leer PRIMERO
├── SPEC.md
├── RESEARCH.md
├── DUDAS.md
├── DEPLOY.md          # cómo levantar el proyecto en local y en producción
├── backend/           # Spring Boot (Java 21 + Maven) — incluye Dockerfile
└── frontend/          # Next.js (TypeScript) + Tailwind
```

Nota: `SPEC.md`, `RESEARCH.md` y `DUDAS.md` vivían originalmente en una carpeta `documentacion/` (así se los referencia en las entradas viejas de `PROGRESO.md`) — el usuario los movió a la raíz del repo el 18/08/2026. Si algún texto viejo dice `documentacion/SPEC.md` o similar, el archivo real está en la raíz.

Antes de escribir código nuevo, revisar si la funcionalidad ya está definida en `SPEC.md`. Si hace falta una decisión técnica no cubierta ahí, tomarla, implementarla y documentarla en `PROGRESO.md`.
