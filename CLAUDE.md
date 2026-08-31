## Lectura obligatoria al empezar cualquier sesión

1. **`CONTEXT.md`** — bitácora técnica. Leer la última entrada para saber qué se
   hizo en la sesión anterior, qué decisiones se tomaron y qué quedó como
   "Pendiente / próximos pasos".

## Stack y estructura del proyecto

- Backend: Java + Spring Boot. Carpeta `backend/`.
- Frontend: Next.js (React). Carpeta `frontend/`.

## Convenciones específicas del stack

- Backend: seguir arquitectura en capas (controller → service → repository).
  Anotaciones de Spring en inglés (son parte del framework), pero nombres de
  clases, métodos y variables propios del negocio en español.
- Frontend: componentes funcionales con hooks, sin class components. Estructura
  de carpetas: [ej: `app/`, `components/`, `hooks/`, `services/`].
- Llamadas a la API del backend centralizadas en [ej: `services/api.ts`], no
  hardcodear URLs sueltas por los componentes.

## Antes de implementar

- Cambio chico y de alcance obvio (1 archivo, bug puntual, lógica ya clara):
  implementá directo, sin pedir plan.
- Cambio que toca 3+ archivos, es ambiguo, o afecta arquitectura/diseño (nuevo
  endpoint con lógica de negocio, cambio de esquema, nueva feature de varias
  pantallas): primero explorá el código relevante y proponeme un plan (qué
  archivos vas a tocar, qué enfoque vas a usar, alternativas consideradas,
  riesgos). Esperá mi aprobación antes de escribir código.
- Si algo es ambiguo o falta información para decidir con seguridad, preguntá
  antes de asumir — no improvises reglas de negocio ni rellenes huecos por tu
  cuenta.

## Reglas no negociables

- Todo el código (nombres de variables, funciones, clases, commits, comentarios)
  va **en español**, salvo convenciones inevitables del framework (`id`, `props`,
  `useState`, anotaciones de Spring, etc.).
- Comentarios explican el **por qué**, no el qué. Javadoc en clases públicas y
  métodos con lógica de negocio no trivial.
- Commits en español, estilo Conventional Commits (`feat:`, `fix:`, `refactor:`,
  `docs:`, `style:`, `test:`, `chore:`), en infinitivo, nunca genéricos.
- **Principio rector no negociable:** el sistema nunca actúa dentro de LinkedIn ni
  de ninguna otra plataforma de empleo en nombre del usuario. Cero bots, cero
  scraping masivo, cero sesiones headless. Todo output es para copiar/pegar o
  ejecutar manualmente. Cualquier pedido que rompa esto no se implementa — se
  documenta el rechazo en el propio ítem de `CAMBIOS.md`.
- No hardcodear vocabulario específico de una industria (skills, roles) en el
  código de negocio — texto libre o catálogos configurables.

## Antes de dar una tarea por terminada

- Mostrame el diff o resumen de los cambios realizados en un archivo DIFF_{FECHA}.md.
- Verificá vos mismo que no te desviaste del plan aprobado ni tocaste código
  fuera del alcance acordado.
- Cada sesión de trabajo termina actualizando `CONTEXT.md` con el formato ya
  existente: qué se hizo, qué decisiones se tomaron y por qué, y qué queda
  pendiente / próximos pasos.
