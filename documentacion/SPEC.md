# SPEC.md — Especificación técnica del proyecto

> Este documento es la referencia técnica de implementación. Está pensado para dárselo directamente a Claude Code (u otra herramienta de desarrollo) como contexto de arranque. El razonamiento, research y justificación de cada decisión vive en `RESEARCH.md` — leelo si necesitás entender el "por qué" de algo.

---

## 0. Instrucciones de trabajo para quien programa este proyecto (leer primero)

Estas reglas aplican a **todo el código que se escriba en este repositorio**, sin excepción, durante toda la vida del proyecto:

1. **Idioma: español.** Nombres de variables, funciones, clases, métodos, componentes, commits, comentarios y documentación van en español (salvo excepciones técnicas inevitables: palabras reservadas del lenguaje, nombres de librerías/anotaciones, convenciones de la industria como `id`, `getId()`, `props`, `useState`, que quedan en inglés porque así las define el propio framework). Ejemplo: `public String generarPosteo()` en vez de `generatePost()`.
2. **Comentarios en el código:** todo archivo debe tener comentarios que expliquen el *por qué*, no solo el *qué*. En Java, usar Javadoc (`/** ... */`) en clases públicas y métodos con lógica de negocio no trivial. No hace falta comentar cada línea, pero sí:
   - El propósito de cada clase/módulo al inicio.
   - Cualquier decisión no obvia (ej. "usamos X en vez de Y porque Z", o referencias a la sección del `RESEARCH.md` que justifica esa lógica, ej. `// ver RESEARCH.md sección 7 - longitud óptima de mensaje`).
   - Funciones complejas o con lógica de negocio (el scoring de matching de ofertas, la generación de keywords automática, los prompts a Claude).
3. **Commits profesionales:** convención tipo [Conventional Commits](https://www.conventionalcommits.org/), en español, con formato:
   ```
   tipo: descripción corta en infinitivo

   [cuerpo opcional explicando el porqué, si el cambio no es obvio]
   ```
   Tipos: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`.

   Ejemplos:
   - `feat: agregar cuestionario de onboarding de marca personal`
   - `fix: corregir cálculo de matching entre oferta y perfil`
   - `refactor: extraer lógica de scoring a servicio separado`
   - `docs: actualizar PROGRESO.md con avance del auditor de perfil`

   Nada de commits genéricos tipo `"cambios"`, `"fix"`, `"update"` sin contexto.
4. **`PROGRESO.md` — bitácora técnica obligatoria:** en la raíz del repo debe existir un archivo `PROGRESO.md` que se actualiza en **cada sesión de trabajo**, con este formato:
   ```markdown
   # Progreso técnico del proyecto

   ## [Fecha] — [Título breve de la sesión]
   **Hecho:**
   - Qué se implementó, en lenguaje concreto.

   **Decisiones técnicas tomadas:**
   - Cualquier decisión de arquitectura/librería/enfoque tomada en la sesión, con el motivo.

   **Pendiente / próximos pasos:**
   - Qué queda para la siguiente sesión.

   **Bloqueos o dudas (si aplica):**
   - Cualquier cosa que haya quedado sin resolver.
   ```
   Este archivo es la memoria persistente del proyecto entre sesiones de Claude Code — cualquier sesión nueva debe leerlo primero.
5. **Antes de escribir código nuevo:** revisar si la funcionalidad ya está definida en este `SPEC.md`. Si hace falta tomar una decisión técnica que no está cubierta acá, tomarla, implementarla, y **documentarla tanto en el código como en `PROGRESO.md`**.
6. **Nunca implementar nada que rompa el principio rector del proyecto** (sección 1): cero automatización de acciones dentro de ninguna plataforma de empleo. Si alguna funcionalidad pedida a futuro requeriría eso, hay que frenar y avisar en vez de implementarla.
7. **Evitar hardcodear vocabulario específico de una industria** (ej. skills de tecnología) en el código de negocio — el modelo de datos y la lógica deben tratar industria/rol/skills como texto libre o catálogos configurables, no enums fijos. Ver `RESEARCH.md` sección 10.
8. **`CAMBIOS.md` — backlog de pedidos del usuario, con prioridad sobre todo lo demás:** en la raíz del repo debe existir un archivo `CAMBIOS.md` donde el usuario anota funcionalidades o modificaciones que quiere que se implementen, en cualquier momento, sin tener que pasar por este documento. **Al empezar cualquier sesión de trabajo, `CAMBIOS.md` se lee primero, antes que el roadmap de la sección 12 y antes que los "próximos pasos" de `PROGRESO.md`.** Si hay ítems pendientes en `CAMBIOS.md`, esos se implementan primero, sin importar en qué etapa del roadmap esté el proyecto. Formato:
   ```markdown
   # Cambios solicitados

   ## Pendientes
   - [ ] [11/08/2026] Descripción de la funcionalidad o modificación pedida

   ## Completados
   - [x] [pedido: 11/08/2026 · completado: 15/08/2026] Descripción de lo que se pidió y se hizo
   ```
   Al completar un ítem, se mueve de "Pendientes" a "Completados" marcado con ambas fechas, y el trabajo hecho se documenta igual que cualquier otro en `PROGRESO.md` (sección 0.4) — `CAMBIOS.md` es el "qué se pidió y cuándo", `PROGRESO.md` sigue siendo el "qué se hizo técnicamente y por qué". Si el usuario pide algo que rompe el principio rector (sección 1) o alguna otra regla no negociable de este documento, no se implementa — se dejan explícitas las razones como comentario en el propio ítem de `CAMBIOS.md` en vez de marcarlo como completado.

---

## 1. Principio rector (no negociable)

El sistema **nunca actúa dentro de LinkedIn ni de ninguna otra plataforma de empleo en nombre del usuario**. No hay bots, no hay scraping masivo automatizado, no hay sesiones headless, no hay extensiones que interactúan con las plataformas. Todo output del sistema queda listo para que el usuario lo copie/pegue o ejecute manualmente. Ver `RESEARCH.md` sección 3 para el detalle legal completo.

---

## 2. Alcance del proyecto

Aplicación web personal (un solo usuario) que combina:
1. Página teórica de conceptos de empleabilidad, marca personal y networking, con bibliografía (sección 11).
2. Onboarding de marca personal, con importancia explícita del completado con dedicación (sección 6).
3. Auditor de perfil multi-plataforma (sección 7).
4. Generador de contenido de alta calidad basado en ejemplos reales (sección 8).
5. Dashboard de búsqueda de ofertas laborales multi-región y multi-plataforma, con tracker de candidaturas (sección 9).
6. Módulo de networking con tracker de contactos (sección 10).

Diseñado pensando en LinkedIn e IT como punto de partida, pero generalizable a otras plataformas de empleo y otras industrias (ver `RESEARCH.md` secciones 6 y 10). Nace como una app de un solo usuario, pero pasó a ser **multi-usuario** a partir del pedido de `CAMBIOS.md` del 19/08/2026: cualquiera puede registrarse (`POST /api/auth/registro`, sin invitación ni aprobación manual) y cada cuenta ve únicamente sus propios datos — perfil de marca personal, auditorías, contenido generado, contactos de networking, keywords y candidaturas. El contenido teórico (sección 11) y el caché de ofertas externas (sección 9.4) siguen siendo globales, compartidos entre todas las cuentas, porque no son datos personales. Sigue sin ser un SaaS con roles/planes/facturación — se optimiza por velocidad de desarrollo y simplicidad de mantenimiento por sobre escalabilidad, y "multi-usuario" acá significa "cada quien ve lo suyo", no un panel de administración multi-tenant.

**Nota sobre los modelos de datos SQL de este documento (secciones 6 a 10):** se escribieron antes del cambio a multi-usuario y no incluyen la columna `usuario_id` — la fuente de verdad real del esquema son las migraciones de Flyway (`backend/src/main/resources/db/migration/`). La migración `V10__agregar_multiusuario.sql` agrega `usuario_id` (con FK a `usuarios`, `on delete cascade`) a `perfil_marca_personal`, `auditorias_perfil`, `posteos_generados`, `contactos_networking`, `keywords_busqueda` y `candidaturas`; lo agrega también, pero *nullable*, a `ejemplos_contenido` (`NULL` = biblioteca semilla compartida, no NULL = ejemplo personal aprobado por ese usuario). `conceptos_teoricos`, `bibliografia` y `ofertas_cache` quedan sin `usuario_id` a propósito, son datos globales. No se reescribieron los bloques SQL de abajo para no duplicar una fuente de verdad que ya vive en las migraciones — antes de tocar cualquiera de estas tablas, mirar la migración real, no solo este documento.

---

## 3. Stack técnico

| Capa | Elección | Notas |
|---|---|---|
| **Backend** | **Java 21 (LTS) + Spring Boot 3.x** | API REST. Módulos: Spring Web, Spring Data JPA, Spring Security, Spring Validation. |
| **Base de datos** | **PostgreSQL** | Gestionada vía Spring Data JPA (Hibernate) + migraciones versionadas con **Flyway**. Para hosting: cualquier Postgres administrado con buen tier gratuito (Neon, Railway, Render) — a definir en la primera sesión de desarrollo y documentar en `PROGRESO.md`. |
| **Autenticación** | **Spring Security + JWT** | Multi-usuario desde `CAMBIOS.md` (19/08/2026): tabla `usuarios`, alta por registro público (`POST /api/auth/registro`, password hasheada con BCrypt), login emite un JWT. Cada request autenticada resuelve el usuario actual una sola vez (`ContextoUsuarioActual`, en `com.proyecto.auth`) y todos los módulos filtran/asignan `usuario_id` a partir de ahí — nunca se confía en un id que venga del cliente. Se sigue optando por un token de vida larga (7 días) en vez del esquema de 5-15 min + refresh típico de APIs multi-usuario de mayor tráfico — sigue siendo una desviación intencional documentada (uso personal, bajo tráfico por cuenta), no un descuido. |
| **Cliente HTTP para APIs externas** | **Spring `RestClient`** (síncrono, para llamadas puntuales como Claude) y **`WebClient`** (reactivo, para las búsquedas de ofertas que consultan varias fuentes en paralelo — ver sección 9.4) | `WebClient` permite lanzar las llamadas a Get on Board/Torre.ai/Adzuna/Jooble en paralelo con timeout y cortar apenas hay resultados suficientes, clave para la estrategia de uso eficiente de recursos. |
| **Generación de texto** | **API de Anthropic (Claude)**, `/v1/messages` | Llamada exclusivamente desde el backend Java — la API key nunca llega al frontend. |
| **Documentación de API** | **springdoc-openapi** (Swagger UI) | Facilita que cualquier sesión de desarrollo entienda los endpoints disponibles sin releer todo el código. |
| **Testing backend** | **JUnit 5 + Mockito** | No hace falta cobertura exhaustiva para un proyecto personal, pero sí tests unitarios para lógica de negocio no trivial: scoring de compatibilidad, generación automática de keywords, cálculo de score de alineación de contactos. |
| **Build tool** | **Maven** | Estructura estándar, buena legibilidad del `pom.xml` para quien retome el proyecto. |
| **Frontend** | **Next.js (TypeScript), App Router** | Consume la API del backend Java vía `fetch`. El JWT se maneja server-side en Next.js (route handler que hace de proxy y guarda el token en una cookie `httpOnly`) para no exponerlo al JS del cliente. |
| **Estilos** | **Tailwind CSS** | |
| **Datos de contactos** | Carga manual del `Connections.csv` exportado por el usuario desde LinkedIn | El backend recibe el archivo vía `multipart/form-data`, lo parsea (Apache Commons CSV) y persiste solo los datos estructurados — no se guarda el archivo crudo. |
| **Hosting backend** | Railway, Render o Fly.io (cualquiera con buen soporte para JVM) | A definir en la primera sesión; documentar en `PROGRESO.md`. |
| **Hosting frontend** | **Vercel** | Integración nativa con Next.js. |
| **Control de versiones** | **Git + GitHub**, monorepo (`backend/` + `frontend/`) | Convención de commits en sección 0. |

---

## 4. Estructura de carpetas propuesta

```
/
├── PROGRESO.md                          # bitácora técnica (sección 0.4) — actualizar cada sesión
├── CAMBIOS.md                           # backlog de pedidos del usuario (sección 0.8) — leer PRIMERO en cada sesión
├── RESEARCH.md                          # research y decisiones de producto
├── SPEC.md                              # este archivo
│
├── backend/                             # proyecto Spring Boot (Maven)
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/proyecto/
│       │   │   ├── config/              # configuración de Spring Security, CORS, OpenAPI
│       │   │   ├── onboarding/          # entidad, repo, servicio, controller de perfil_marca_personal (sección 6)
│       │   │   ├── teoria/              # módulo de página teórica (sección 11)
│       │   │   ├── auditor/             # auditor de perfil multi-plataforma (sección 7)
│       │   │   ├── contenido/           # generador de contenido + biblioteca de ejemplos (sección 8)
│       │   │   ├── ofertas/             # búsqueda de ofertas, integraciones externas, cache, candidaturas (sección 9)
│       │   │   │   └── fuentes/         # clientes de Get on Board, Torre.ai, Adzuna, Jooble, feeds remotos, JSearch
│       │   │   ├── networking/          # tracker de contactos (sección 10)
│       │   │   ├── claude/              # cliente de la API de Anthropic
│       │   │   ├── auth/                # login, JWT, usuario único
│       │   │   └── common/              # utilidades compartidas
│       │   └── resources/
│       │       ├── application.yml
│       │       └── db/migration/        # migraciones de Flyway (V1__..., V2__..., etc.)
│       └── test/                        # tests unitarios (JUnit + Mockito)
│
└── frontend/                            # proyecto Next.js (TypeScript)
    └── src/
        ├── app/
        │   ├── teoria/                  # página teórica (sección 11)
        │   ├── onboarding/              # cuestionario en 5 bloques (sección 6)
        │   ├── perfil/                  # auditor de perfil multi-plataforma (sección 7)
        │   ├── contenido/               # generador de posteos (sección 8)
        │   ├── ofertas/                 # dashboard de ofertas + tracker de candidaturas (sección 9)
        │   ├── networking/              # tracker de contactos (sección 10)
        │   └── api/auth/                # route handler proxy que maneja el JWT en cookie httpOnly
        ├── components/                  # componentes de UI reutilizables
        ├── lib/
        │   ├── api-cliente.ts           # wrapper de fetch hacia el backend Java
        │   └── tipos.ts                 # tipos de TypeScript compartidos (reflejan los DTOs del backend)
        └── ...
```

Esta estructura es un punto de partida — se puede ajustar en la primera sesión de desarrollo, pero cualquier cambio se documenta en `PROGRESO.md`.

---

## 5. Fuentes de datos — ofertas laborales, por región

LinkedIn no ofrece una API de búsqueda de empleo de acceso abierto (ver `RESEARCH.md` sección 6.1). El backend integra estas fuentes, consultadas según la región/país que pida el usuario (ver `RESEARCH.md` sección 6.2 para el detalle de cobertura por región):

1. **Get on Board (GetOnBrd) API** — portal curado de empleos tech en LatAm y remoto. Se consulta solo cuando el `rol_buscado` del onboarding es de perfil tech (ver `RESEARCH.md` sección 10).
2. **Torre.ai API / MCP Server** — red de talento remoto/LatAm, gratis. Mismo criterio que Get on Board.
3. **Adzuna API** — agregador generalista, fuerte en Norteamérica y Europa. Fuente principal para perfiles no-tech. 1.000 llamadas/mes gratis.
4. **Jooble API** — mejor alcance geográfico global entre las gratuitas (60+ países), útil sobre todo para Asia y regiones con poca cobertura de las otras fuentes.
5. **Feeds de empleo remoto** (Arbeitnow, RemoteOK, Remotive, Himalayas, Jobicy) — categoría propia "100% remoto", sin filtro de país.
6. **JSearch (RapidAPI)** — agrega resultados de Google for Jobs (LinkedIn, Indeed, Glassdoor, ZipRecruiter). Fuente complementaria de volumen, no principal. 200 requests/mes gratis.
7. **USAJOBS / endpoints de ATS** (Greenhouse, Lever, Ashby) — casos puntuales.

**Descartadas explícitamente:** Computrabajo, Bumeran, ZonaJobs, EURES (sin API pública gratuita) — no integrar bajo ninguna circunstancia salvo que alguna lance una API oficial en el futuro (revisar `RESEARCH.md` sección 6 antes de reconsiderar).

**Importante:** guardar las credenciales de todas estas APIs como variables de entorno (nunca commiteadas), y documentar en `PROGRESO.md` cuál se integró primero y por qué.

---

## 6. Perfil de marca personal — onboarding

### 6.1 Mensaje de importancia (implementar tal cual, antes del primer bloque)

El frontend debe mostrar este texto de forma prominente (no un tooltip menor, sino un bloque destacado) antes de que el usuario empiece a responder:

> *"Esta sección es la base de todo el sistema. Cada mensaje, cada posteo y cada priorización que el sistema genere de acá en adelante se construye a partir de lo que respondas ahora. No hay atajos: cuanto más honesto, específico y pensado sea lo que escribas, mejor y más auténtico va a ser el resultado — y cuanto más genéricas sean las respuestas, más genérico (y menos útil) va a ser todo lo que el sistema te ofrezca después. Tomate el tiempo que necesites."*

### 6.2 Estructura en 5 bloques (wizard, no formulario único)

Ver el detalle completo de las ~20 preguntas en `RESEARCH.md` sección 8.2. Resumen de bloques:

1. **Objetivo** — objetivo principal, rol buscado, industrias/empresas de interés, modalidad, ubicación y países/regiones de interés.
2. **Marca personal** — frase de auto-descripción, pilares de contenido, tono, logros destacados, línea roja.
3. **Personalidad y voz auténtica** — diferenciador, anécdota/desafío profesional, valores no negociables, 3 palabras que lo describan, referente profesional, interés personal a mostrar.
4. **Trayectoria y contexto** — primer trabajo relevante, percepción a desmentir, certificaciones/estudios en curso.
5. **Ritmo y formato** — frecuencia de posteo semanal, formato preferido.

### 6.3 Indicador de progreso

Diseño por defecto (sin imagen de referencia todavía — ver `RESEARCH.md` sección 8.3): **barra segmentada de 5 pasos**, uno por bloque. Estados por segmento: `pendiente` (gris), `activo` (color de acento, resaltado), `completado` (color de acento sólido + check). Mostrar el nombre corto del bloque debajo de cada segmento. Implementar como componente reutilizable (`<IndicadorProgreso pasos={5} pasoActual={n} />`) para poder reemplazar el estilo visual fácilmente apenas se tenga la imagen de referencia real.

### 6.4 Modelo de datos

```sql
create extension if not exists pgcrypto;

create table perfil_marca_personal (
  id uuid primary key default gen_random_uuid(),

  -- Bloque 1: objetivo
  objetivo_principal text not null,
  rol_buscado text,
  industrias_interes text[],
  modalidad text,                 -- 'remoto' | 'hibrido' | 'presencial'
  ubicacion text,
  paises_interes text[],          -- códigos de país (ISO), texto libre
  regiones_interes text[],        -- 'latam' | 'europa' | 'norteamerica' | 'asia' | 'global'

  -- Bloque 2: marca personal
  descripcion_una_frase text,
  pilares_contenido text[],
  tono text,                      -- 'casual' | 'formal' | 'tecnico' | 'inspiracional'
  logros_destacados text,
  linea_roja text,

  -- Bloque 3: personalidad y voz auténtica
  diferenciador text,
  anecdota_profesional text,
  valores_no_negociables text[],
  tres_palabras text[],
  referente_profesional text,
  interes_personal text,

  -- Bloque 4: trayectoria y contexto
  primer_trabajo_relevante text,
  percepcion_a_desmentir text,
  certificaciones_estudios text,

  -- Bloque 5: ritmo y formato
  frecuencia_posteo_semanal int,
  formatos_preferidos text[],     -- subconjunto del catálogo de la sección 8.4: 'meme' | 'infografia' | 'carrusel' | 'texto_simple' | 'encuesta' | 'cita_visual' | 'lista_tips' | 'comparacion' | 'caso_real' — preselección de checkboxes que trae marcados el generador de contenido por defecto (el usuario los puede cambiar en cada generación puntual)

  -- Progreso del onboarding (para el indicador de la sección 6.3)
  bloques_completados int default 0, -- 0-5

  creado_en timestamptz default now(),
  actualizado_en timestamptz default now()
);
```

---

## 7. Auditor de perfil multi-plataforma

### 7.1 Selector de plataforma

El usuario puede switchear entre distintas plataformas de empleo/redes profesionales donde tiene perfil (LinkedIn, Get on Board, Torre.ai, u "Otro" genérico). Al elegir una, el sistema muestra qué campos son más relevantes para esa plataforma específica y permite cargar/pegar el contenido actual de cada campo para recibir sugerencias — igual que ya se hizo para LinkedIn en `RESEARCH.md` sección 12.

**Nota honesta de research (ver `RESEARCH.md` sección 4):** el nivel de detalle sobre "qué campo pesa más" que tenemos para LinkedIn (headline 5x más indexado, etc.) no existe públicamente para otras plataformas. Para LinkedIn el checklist usa el orden de prioridad ya definido (headline → foto/banner → about → experiencia → skills → featured → recomendaciones → recencia). Para otras plataformas, el checklist usa principios generales de perfil profesional completo (foto, titular/resumen claro, experiencia con logros medibles, skills/tags relevantes, portfolio/links) hasta que haya mejor research específico disponible.

### 7.2 Modelo de datos

```sql
create table auditorias_perfil (
  id uuid primary key default gen_random_uuid(),
  plataforma text not null,        -- 'linkedin' | 'getonboard' | 'torre' | 'otro'
  campo text not null,             -- 'headline' | 'foto' | 'banner' | 'about' | 'experiencia' | 'skills' | 'featured' | 'recomendaciones' | otro según plataforma
  contenido_actual text,           -- lo que el usuario pegó/describió de ese campo
  estado text,                     -- 'ok' | 'ajuste_sugerido' | 'sin_evaluar'
  sugerencia text,                 -- texto generado por Claude, listo para pegar
  comentario text,                 -- explicación de por qué se sugiere el cambio
  fecha_auditoria timestamptz default now()
);
```

### 7.3 Flujo

1. El usuario elige la plataforma y el campo a auditar.
2. Pega o describe el contenido actual de ese campo (texto, o referencia a una captura ya analizada en `RESEARCH.md`).
3. El backend genera (vía Claude), con el contexto del perfil de marca personal (sección 6) y las reglas de la plataforma elegida, una evaluación (`ok` / `ajuste_sugerido`) y, si aplica, una sugerencia de texto lista para pegar.
4. **Repetible en cualquier momento:** el usuario puede volver a auditar un campo ya evaluado (por ejemplo, después de aplicar una sugerencia) y el sistema vuelve a sugerir correcciones sobre el contenido actualizado — cada corrida queda guardada como una fila nueva en `auditorias_perfil`, no pisa la anterior, para tener historial de cómo fue mejorando el perfil.

---

## 8. Generador de contenido

### 8.1 Principio: nunca generar contenido genérico o de baja calidad

Cada llamada a Claude para generar un posteo consume tokens reales — generar contenido mediocre que el usuario tiene que descartar y volver a pedir es un desperdicio doble (de tokens y de la paciencia del usuario). La estrategia para evitar esto:

1. **Prompt de sistema muy trabajado y estable**, con la variable real siendo el tema puntual y el/los formato(s) marcados por checkbox (sección 8.4) que el usuario pide generar en cada corrida — nada de improvisar la estructura del prompt cada vez.
2. **Biblioteca de ejemplos (few-shot) organizada por categoría de formato**, filtrada primero por el formato elegido y después por el pilar de contenido más cercano al tema pedido (ver detalle completo en 8.4). Esto le da al modelo un estándar concreto de qué significa "bueno" en ese formato específico, en vez de dejarlo librado a su criterio general.
3. **Loop de autocrítica antes de mostrarle el resultado al usuario:** el backend genera el borrador, y en una segunda llamada le pide a Claude que lo evalúe contra una rúbrica corta (¿tiene hook claro? ¿es nativo, sin links externos en el cuerpo? ¿cierra con pregunta? ¿respeta el tono y la línea roja del onboarding? ¿coincide con la longitud/formato pedido?). Si falla algún punto, se regenera una vez más antes de mostrarlo.
4. **Feedback loop con contenido real:** cuando el usuario marca un posteo generado como "usado" o "me gustó", ese contenido se guarda en la biblioteca de ejemplos (en la categoría de formato correspondiente) como referencia futura, para que el few-shot mejore con el tiempo en base a lo que realmente funcionó para este usuario en particular.

### 8.2 Modelo de datos

```sql
create table ejemplos_contenido (
  id uuid primary key default gen_random_uuid(),
  formato text not null,           -- ver catálogo completo en 8.4 — es el criterio de "carpeta"/categoría
  pilar_contenido text,            -- a qué pilar de contenido del onboarding corresponde (filtro de segundo nivel)
  contenido text not null,         -- el texto/copy/estructura del ejemplo
  guia_visual text,                -- para formatos visuales (meme, infografía, cita): descripción de la pieza gráfica (ver 8.4)
  origen text not null,            -- 'curado_manual' | 'aprobado_por_usuario'
  metricas_referencia jsonb,       -- opcional: engagement real si se conoce
  creado_en timestamptz default now()
);

create table posteos_generados (
  id uuid primary key default gen_random_uuid(),
  tema text not null,
  formatos_solicitados text[],     -- uno o más formatos marcados por checkbox para esta generación (sección 8.4)
  formato text not null,           -- el formato puntual de este resultado (una fila por formato generado)
  contenido_generado text not null,
  guia_visual_generada text,       -- para formatos visuales: la guía de composición generada junto al copy
  paso_autocritica boolean default false,
  estado text default 'generado', -- 'generado' | 'usado' | 'descartado'
  creado_en timestamptz default now()
);
```

### 8.3 Semilla inicial de ejemplos

Antes de poner en marcha el generador, cargar en `ejemplos_contenido` una primera tanda curada manualmente (5-10 ejemplos por formato) siguiendo los principios de `RESEARCH.md` sección 2 y 2.1. Esto es trabajo de curaduría, no de código — documentar en `PROGRESO.md` cuándo se cargó y de dónde salieron los ejemplos.

### 8.4 Checkboxes de formato/estilo y organización por categoría

**Catálogo de formatos** (checkboxes que ve el usuario antes de pedir la generación — detalle y justificación de cada uno en `RESEARCH.md` sección 2.1):

`meme` · `infografia` · `carrusel` · `texto_simple` · `encuesta` · `cita_visual` · `lista_tips` · `comparacion` · `caso_real`

Estos valores son exactamente los que va a tomar el campo `formato` de `ejemplos_contenido` — cada uno actúa como una "carpeta" lógica de la biblioteca de ejemplos (no hace falta que sean carpetas de archivos reales; alcanza con que `formato` sea la clave de filtrado principal en la consulta).

**Flujo de generación:**
1. El usuario tilda uno o más formatos, escribe/elige el tema, y confirma.
2. Por cada formato tildado, el backend arma un prompt independiente:
   - Consulta `ejemplos_contenido where formato = <el tildado>` — **este es el filtro de primer nivel**, la "carpeta" de la que se sacan los ejemplos.
   - Dentro de ese subconjunto, prioriza los ejemplos cuyo `pilar_contenido` esté más cerca del tema pedido (filtro de segundo nivel).
   - Inyecta el perfil de marca personal completo (tono, voz, línea roja, personalidad — sección 6) para adaptar el resultado.
3. Genera el contenido, pasa por el loop de autocrítica (8.1), y guarda el resultado en `posteos_generados` con su `formato` correspondiente.
4. Si el usuario tildó más de un formato, recibe una versión por cada uno, para el mismo tema — útil para comparar cuál formato le sirve más para esa idea puntual.

**Formatos visuales vs. formatos de solo texto:** para `meme`, `infografia` y `cita_visual`, además del copy/texto, el prompt le pide a Claude que genere una `guia_visual` — una descripción concreta de la pieza (ej. para un meme: "formato de dos paneles, imagen de [situación reconocible], texto arriba: '...', texto abajo: '...'"; para una infografía: qué secciones/datos van en qué orden). El sistema **no genera la imagen final** — el usuario arma la pieza gráfica a partir de esa guía, en la herramienta que prefiera. Esto queda documentado como límite explícito de alcance en `RESEARCH.md` sección 2.1.

---

## 9. Dashboard de ofertas + tracker de candidaturas

### 9.1 Flujo general

1. El sistema deriva las keywords de búsqueda automáticamente del perfil de marca personal (sección 9.2) — el usuario nunca escribe keywords a mano.
2. El usuario elige país específico y/o región amplia (LATAM, Europa, Norteamérica, Asia, Global/remoto) — ver `RESEARCH.md` sección 6.2 para cobertura real por región.
3. El backend consulta las fuentes de la sección 5 en el orden y con la estrategia de caché de la sección 9.4, sin exponer nunca al frontend de qué fuente vino cada resultado (sección 9.5).
4. Calcula un score de compatibilidad contra el perfil de marca personal.
5. Muestra las ofertas rankeadas en el dashboard.
6. Por cada oferta, genera (vía Claude) un mensaje de 50-70 palabras para el reclutador (`RESEARCH.md` sección 7).
7. El usuario también puede pegar un **link o el texto** de una oferta puntual para que el sistema la analice fuera del flujo de búsqueda automática (sección 9.6).
8. Cuando el usuario se postula, la oferta pasa a ser una candidatura trackeada (sección 9.7).

### 9.2 Generación automática de keywords + registro de rendimiento

```sql
create table keywords_busqueda (
  id uuid primary key default gen_random_uuid(),
  keyword text not null,
  origen text,                     -- 'rol_buscado' | 'industria_interes' | 'pilar_contenido' | 'skill_detectada'
  activa boolean default true,     -- se puede desactivar sola si rinde mal, ver abajo
  creado_en timestamptz default now()
);

create table keywords_rendimiento (
  id uuid primary key default gen_random_uuid(),
  keyword_id uuid references keywords_busqueda(id),
  fuente_interna text not null,    -- fuente real consultada (nunca expuesta al frontend, ver 9.5)
  region text,
  pais text,
  cantidad_resultados int,
  cantidad_relevantes int,         -- resultados con score de compatibilidad alto
  fecha_busqueda timestamptz default now()
);
```

**Lógica:** al onboarding completo (o cada vez que se actualiza), el backend genera un set inicial de keywords a partir de `rol_buscado`, `industrias_interes` y `pilares_contenido` (vía Claude, pidiéndole que extraiga términos de búsqueda concretos y variantes). Cada búsqueda registra en `keywords_rendimiento` cuántos resultados relevantes trajo cada keyword por fuente/región. Periódicamente (ej. cada 20 búsquedas), una tarea simple desactiva (`activa = false`) las keywords con rendimiento sistemáticamente bajo y le pide a Claude nuevas variantes basadas en las que sí rindieron — sin que el usuario tenga que intervenir nunca.

### 9.3 Búsqueda por país, por región y por plataforma de origen

`region` es un agrupador de países (ver mapeo en `RESEARCH.md` sección 6.2: LATAM, Europa, Norteamérica, Asia, Global/remoto). El usuario puede elegir un país puntual (más preciso) o una región completa (más amplio) al lanzar o programar una búsqueda; internamente esto se traduce a los parámetros de país/ubicación de cada fuente externa que lo soporte, y a nada (se ignora el filtro) en las fuentes que no discriminan por país, como los feeds 100% remotos.

Además, el usuario puede filtrar por **plataforma de origen** (LinkedIn / Get on Board / Torre.ai / Indeed / Glassdoor / Otras) — este filtro es distinto e independiente del filtro de fuente técnica interna, que sigue sin exponerse nunca (ver `RESEARCH.md` sección 6.5 y 6.9 para la distinción completa). El campo `plataforma_origen` se completa así:
- Para Get on Board y Torre.ai: coincide con la fuente consultada.
- Para resultados de JSearch: se toma directo del campo `job_publisher` que devuelve esa API (ahí es donde aparecen valores como `LinkedIn`, `Indeed`, `Glassdoor`, `ZipRecruiter`).
- Para Adzuna y Jooble: queda como `otras` (esos agregadores no identifican la plataforma de origen del aviso).

**Importante para la UI:** si el usuario filtra por "solo LinkedIn", el sistema debe mostrar que la cobertura es parcial (depende solo de lo que JSearch identifique), no dar la sensación de una búsqueda exhaustiva dentro de LinkedIn — ver la limitación documentada en `RESEARCH.md` sección 6.9.

### 9.4 Estrategia de uso eficiente de recursos

```sql
create table ofertas_cache (
  id uuid primary key default gen_random_uuid(),
  hash_busqueda text not null,     -- hash de (keywords activas + región + país), para deduplicar búsquedas repetidas
  fuente_interna text not null,    -- interno, nunca expuesto (sección 9.5)
  plataforma_origen text,          -- 'linkedin' | 'getonboard' | 'torre' | 'indeed' | 'glassdoor' | 'otras' — SÍ se expone (sección 9.3)
  id_externo text,                 -- id de la oferta en la fuente original
  empresa text,
  puesto text,
  descripcion text,
  url_oferta text,
  pais text,
  region text,
  modalidad text,
  rango_salarial text,
  fecha_publicacion date,
  fecha_cacheado timestamptz default now()
);
```

- **Caché por hash de búsqueda:** antes de consultar cualquier fuente externa, se busca si ya existe un resultado cacheado reciente (ventana configurable, ej. 24-48hs) para el mismo hash de `(keywords activas + región/país)`. Si existe, se sirve desde ahí.
- **Orden de consulta con `WebClient` en paralelo:** primero las fuentes sin límite estricto (feeds remotos, Get on Board, Torre.ai), y solo si hace falta completar resultados se consultan Adzuna/Jooble/JSearch (con cupos limitados). Usar `WebClient` para lanzar las consultas de las fuentes prioritarias en paralelo, con un timeout corto, y solo disparar las fuentes secundarias si el conteo de resultados relevantes no alcanza un umbral mínimo.
- **Búsqueda programada, no 100% on-demand:** dado que es un solo usuario, correr una búsqueda de fondo con una frecuencia configurable (ej. diaria) en vez de golpear las APIs cada vez que se abre el dashboard. El dashboard lee de `ofertas_cache`; el usuario puede forzar una búsqueda nueva manualmente si quiere resultados frescos ya.

### 9.5 Qué se expone al frontend y qué no

Los DTOs que el backend expone al frontend **nunca incluyen `fuente_interna`** (la API/agregador consultado — sección 6.5 de `RESEARCH.md`). Sí incluyen `plataforma_origen`, porque es información legítima para el usuario y es la base del filtro de la sección 9.3. Resumen:

| Campo | ¿Se expone al frontend? |
|---|---|
| `fuente_interna` (Adzuna, Jooble, JSearch, Get on Board, Torre.ai como *fuente técnica*) | ❌ Nunca |
| `plataforma_origen` (LinkedIn, Indeed, Glassdoor, Get on Board, Torre.ai como *plataforma real*) | ✅ Sí — es filtrable |
| Empresa, puesto, descripción, ubicación, modalidad, salario, score | ✅ Sí |

### 9.6 Análisis de oferta por link o texto pegado

Endpoint separado del flujo de búsqueda automática:
- Si el usuario pega un **link que no es de LinkedIn**: el backend hace un fetch simple de esa página puntual (lectura única de una URL que el propio usuario proveyó, no un crawler) y extrae el texto de la oferta para analizarla.
- Si el usuario pega un **link de LinkedIn**, o directamente pega el **texto** de la oferta: el backend nunca hace fetch a LinkedIn (sería scraping, prohibido por el principio rector) — solo procesa el texto que el usuario pegó manualmente.
- En ambos casos, el resultado se analiza igual que una oferta traída por búsqueda automática: se calcula el score de compatibilidad y se genera el mensaje al reclutador.

### 9.7 Tracker de candidaturas

```sql
create table candidaturas (
  id uuid primary key default gen_random_uuid(),

  empresa text not null,
  puesto text not null,
  fuente_interna text,             -- interno, nunca expuesto (sección 9.5)
  plataforma_origen text,          -- SÍ se expone (sección 9.3)
  url_oferta text,
  modalidad text,
  ubicacion text,
  pais text,
  region text,
  rango_salarial text,
  score_compatibilidad int,

  estado text default 'guardada', -- 'guardada' | 'postulado' | 'en_proceso' | 'entrevista' | 'oferta_recibida' | 'rechazado' | 'retirado' | 'aceptado'
  etapa_actual text,
  nivel_interes text default 'sin_evaluar',

  fecha_postulacion date,
  fecha_ultima_actualizacion timestamptz default now(),
  fecha_proximo_paso date,

  contacto_id uuid references contactos_networking(id),

  -- Información de contacto de la oferta, extraída por IA (sección 9.8)
  tipo_contacto text,              -- 'formulario_externo' | 'email_directo' | 'postulacion_interna_plataforma' | 'persona_rrhh_mencionada' | 'pagina_empresa' | 'no_encontrado'
  valor_contacto text,             -- el email, link o nombre detectado, si existe
  recomendacion_contacto text,     -- próximo paso sugerido en lenguaje simple, sobre todo cuando tipo_contacto = 'no_encontrado'

  mensaje_enviado text,
  cv_version text,

  notas text,

  creado_en timestamptz default now()
);

create table candidaturas_eventos (
  id uuid primary key default gen_random_uuid(),
  candidatura_id uuid references candidaturas(id) on delete cascade,

  tipo text not null,             -- 'postulacion_enviada' | 'respuesta_recibida' | 'entrevista_agendada' | 'entrevista_realizada' | 'oferta_recibida' | 'rechazo_recibido' | 'nota_manual'
  fecha date not null default current_date,
  detalle text,

  creado_en timestamptz default now()
);
```

**Vista sugerida:** tablero kanban por `estado`, o tabla filtrable/ordenable por `score_compatibilidad`, `fecha_ultima_actualizacion` o `nivel_interes`. Alertas de seguimiento con `fecha_proximo_paso` vencida. Ficha de candidatura con historial completo de eventos + link directo al contacto asociado en el tracker de networking + bloque separado y visible con la información de contacto (sección 9.8).

### 9.8 Análisis de información de contacto por IA

Cada vez que se procesa una oferta (búsqueda automática o pegada por link/texto — sección 9.6), la misma llamada a Claude que genera el score y el mensaje al reclutador también extrae, de forma estructurada, la información de contacto (ver razonamiento completo en `RESEARCH.md` sección 6.10):

**Prompt — instrucción a incluir:** pedirle explícitamente al modelo que analice el texto completo de la oferta y devuelva:
- `tipo_contacto`: uno de `formulario_externo`, `email_directo`, `postulacion_interna_plataforma`, `persona_rrhh_mencionada`, `pagina_empresa`, `no_encontrado`.
- `valor_contacto`: el dato concreto encontrado (email, URL, o nombre de una persona), o vacío si no hay.
- `recomendacion_contacto`: 1-2 frases en lenguaje simple con el próximo paso — especialmente importante cuando `tipo_contacto = 'no_encontrado'`, para que el usuario nunca se quede sin saber qué hacer (ej. "no se detectó un contacto directo en el aviso — usá el botón de postulación oficial de la plataforma, o revisá si tenés algún contacto de RR.HH. de esta empresa en tu tracker de networking").

**Por qué no se resuelve con reglas fijas:** un extractor basado en patrones (regex de emails, búsqueda de palabras como "aplicar") se rompe constantemente porque el formato de "cómo contactar" varía por plataforma, por empresa y por cómo redactó el aviso quien lo publicó — es tarea de comprensión de texto no estructurado, no de matching de patrones.

**Dónde se muestra:** en la ficha de la candidatura, como un bloque separado y visible ("Cómo contactar"), no mezclado con el resto de la descripción de la oferta, para que el usuario sepa de un vistazo cómo avanzar.

---

## 10. Módulo de networking — tracker de contactos

### 10.1 Flujo general

1. El usuario sube su `Connections.csv` (exportado oficialmente desde LinkedIn) vía `multipart/form-data`.
2. El backend lo parsea (Apache Commons CSV) y crea/actualiza un registro en `contactos_networking` por cada persona — sin pisar los datos que el usuario ya haya cargado a mano.
3. Calcula automáticamente un score de alineación cruzando cargo/empresa del contacto contra el onboarding, y sugiere una prioridad inicial.
4. El usuario gestiona el tracker desde una vista tipo tablero o lista, y cada interacción por fuera del sistema se carga en `interacciones_networking`.
5. Para contactos nuevos, el sistema genera una guía de búsqueda asistida (términos sugeridos para la barra de búsqueda de LinkedIn) — nunca los busca por su cuenta.

### 10.2 Modelo de datos

```sql
create table contactos_networking (
  id uuid primary key default gen_random_uuid(),

  nombre text not null,
  apellido text,
  posicion_actual text,
  empresa_actual text,
  ubicacion text,
  url_linkedin text,

  primera_conexion date,
  ultima_interaccion date,

  nivel_prioridad text default 'sin_evaluar',
  score_alineacion int,
  tipo_contacto text,
  empresa_objetivo boolean default false,
  origen_conexion text,

  estado_relacion text default 'nueva',
  proxima_accion text,
  fecha_recordatorio date,

  notas text,
  tags text[],

  creado_en timestamptz default now(),
  actualizado_en timestamptz default now()
);

create table interacciones_networking (
  id uuid primary key default gen_random_uuid(),
  contacto_id uuid references contactos_networking(id) on delete cascade,

  tipo text not null,
  fecha date not null default current_date,
  detalle text,

  creado_en timestamptz default now()
);
```

### 10.3 Score de alineación (cálculo sugerido)

- +40 si `empresa_actual` matchea alguna empresa de interés del onboarding.
- +30 si `posicion_actual` contiene palabras clave relacionadas al `rol_buscado` o a roles de reclutamiento.
- +20 si `tipo_contacto` es `reclutador` o `empleado_empresa_objetivo`.
- +10 si la conexión es reciente o ya hubo interacción previa registrada.

### 10.4 Vista sugerida y generación de mensajes

Tablero filtrable por `estado_relacion` y `nivel_prioridad`, con alertas de seguimiento vencido. Ficha de contacto con historial completo de interacciones + botón para generar (vía Claude) un mensaje sugerido de reconexión, usando `tipo_contacto`, `notas`, `origen_conexion` y tiempo desde `ultima_interaccion` como contexto.

---

## 11. Página teórica — conceptos y bibliografía

### 11.1 Modelo de datos

```sql
create table bibliografia (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,              -- 'libro' | 'paper' | 'articulo'
  titulo text not null,
  autor text,
  anio int,
  tema text,                       -- 'empleabilidad' | 'marca_personal' | 'networking' | 'busqueda_empleo'
  descripcion_breve text,
  url text,
  orden int default 0
);

create table conceptos_teoricos (
  id uuid primary key default gen_random_uuid(),
  categoria text not null,         -- 'empleabilidad' | 'marca_personal' | 'networking' | 'busqueda_estrategica' | 'bienestar_en_la_busqueda'
  titulo text not null,
  resumen text not null,           -- versión corta para mostrar en la página
  contenido_extendido text,        -- versión larga opcional
  bibliografia_relacionada uuid[], -- referencias a bibliografia.id
  orden int default 0
);
```

### 11.2 Contenido a cargar (semilla inicial)

Ver el detalle completo de conceptos y bibliografía investigados en `RESEARCH.md` sección 9: modelo CareerEDGE, employability framework de Hillage & Pollard, career adaptability de Savickas, planned happenstance de Krumboltz, self-presentation theory de Goffman, personal brand equity, la fuerza de los lazos débiles de Granovetter, y capital social de Bourdieu — más la bibliografía de libros (*Never Eat Alone*, *The Start-Up of You*, *Designing Your Life*, *What Color Is Your Parachute?*, *How to Win Friends and Influence People*) y papers académicos asociados.

**Trabajo de carga inicial:** curar y cargar este contenido en las tablas de arriba es trabajo de contenido, no de código — documentar en `PROGRESO.md` cuándo se cargó la primera versión.

### 11.3 Vista sugerida

Página con navegación por categoría (empleabilidad / marca personal / networking / búsqueda estratégica / bienestar), cada concepto mostrado con su resumen y, al expandir, el contenido extendido junto con las referencias bibliográficas relacionadas (mostrando título, autor y una línea de por qué se recomienda, con link si existe). Contenido estático servido desde la base de datos, no generado dinámicamente por IA en cada visita.

---

## 12. Roadmap de implementación sugerido

Orden pensado para minimizar dependencias externas al arrancar:

1. **Setup del repo:** estructura `backend/` (Spring Boot + Maven + Postgres local vía Docker) y `frontend/` (Next.js + TypeScript + Tailwind), `PROGRESO.md` inicial, autenticación básica con JWT.
2. **Onboarding** (sección 6) — no depende de ninguna API externa.
3. **Página teórica** (sección 11) — no depende de ninguna API externa, es contenido estático curado.
4. **Auditor de perfil** (sección 7) — depende del onboarding y de Claude, no de APIs externas de empleo.
5. **Generador de contenido** (sección 8) — depende del onboarding; cargar la semilla de ejemplos antes de probarlo en serio.
6. **Módulo de networking** (sección 10) — depende de que el usuario suba su CSV, no de APIs externas.
7. **Dashboard de ofertas + tracker de candidaturas** (sección 9) — es lo último porque depende de integrar múltiples APIs externas y de la lógica de caché/paralelismo, que es la pieza con más partes móviles. El tracker de candidaturas en sí (9.7) puede desarrollarse en paralelo, ya que solo depende del modelo de datos.

Cada uno de estos pasos, al completarse, debe quedar reflejado en `PROGRESO.md` con la fecha y el detalle de lo hecho.

---

## 13. Variables de entorno esperadas

**Backend (`application.yml` / variables de entorno):**
```
# Base de datos
DB_URL=jdbc:postgresql://localhost:5432/nombre_db
DB_USUARIO=
DB_PASSWORD=

# Seguridad
JWT_SECRET=

# Anthropic
ANTHROPIC_API_KEY=

# Fuentes de ofertas laborales
GETONBOARD_API_KEY=
TORRE_API_KEY=
ADZUNA_APP_ID=
ADZUNA_APP_KEY=
JOOBLE_API_KEY=
JSEARCH_RAPIDAPI_KEY=
```

**Frontend (`.env.local`):**
```
BACKEND_API_URL=http://localhost:8080
```

Nunca commitear archivos `.env` ni `application-local.yml` con secretos — deben estar en `.gitignore` desde el primer commit.
