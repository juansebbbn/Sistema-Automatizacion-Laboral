# Motor de búsqueda de ofertas — cómo funciona por dentro

Explicación del pipeline completo desde que se generan las keywords hasta que el usuario ve una oferta en pantalla. Pensado para entender el motor, no como spec de implementación (para eso está `FEATURES.md`).

Importante primero: **no hay ningún cron ni scheduler corriendo en segundo plano** (`grep -rn "@Scheduled" backend/src/main/java` no devuelve nada). Todo el pipeline se dispara porque el usuario hace clic en algo. Esto es deliberado — evita pegarle a APIs externas con rate limit sin que nadie esté mirando, y evita que dos usuarios se pisen contadores compartidos.

---

## Paso 1 — Generar las keywords iniciales (con Claude)

Botón "generar keywords" → `POST /api/ofertas/keywords/generar` → `OfertasControlador.generarKeywords()` → `KeywordServicio.generarKeywordsIniciales()`.

Lo que hace ese servicio:
1. Lee el perfil de marca personal del usuario (`PerfilMarcaPersonalServicio.obtener()`): rol buscado, industrias de interés, pilares de contenido.
2. Arma un prompt fijo pidiéndole a Claude entre 8 y 15 keywords en JSON estricto, con esos datos como contexto.
3. Llama a `AnthropicCliente.generarJson(...)`, que pega contra `https://api.anthropic.com/v1/messages` (la key que configuraste en `application-local.yml` es exactamente la que usa esta llamada).
4. Antes de guardar, descarta las que ya existen como keyword activa (comparación case-insensitive) para no duplicar.
5. Guarda cada una en la tabla `keywords_busqueda`, con un `origen` (`rol_buscado`, `industria_interes`, `pilar_contenido`, `skill_detectada`, o `manual` si la agregó el usuario a mano).

Detalle de diseño: las keywords generadas por IA **no tienen toggle manual** — el usuario solo puede borrar las que él mismo agregó (`origen="manual"`). Las de IA se desactivan solas si rinden mal (ver Paso 5).

---

## Paso 2 — Buscar ofertas usando esas keywords

Botón "buscar ofertas" → `GET /api/ofertas/buscar?region=&pais=` → `BuscadorOfertasServicio.buscar()`.

### 2.1 — Caché primero (para no gastar cuota de las APIs)

Se calcula un hash SHA-256 de `keywords activas + región + país` (`HashBusqueda.calcular`), con las keywords ordenadas alfabéticamente para que el mismo conjunto en distinto orden dé el mismo hash. Si existe una búsqueda cacheada con ese hash de **menos de 24 horas**, se devuelve directo — no se toca ninguna API externa.

### 2.2 — Fuentes primarias (siempre, sin costo)

Si no hay caché vigente, se consultan en paralelo (no bloqueante, con `Flux.merge` + timeout de 10s por fuente) las fuentes que no necesitan credenciales pagas:

- **Arbeitnow** y **RemoteOK** — feeds públicos sin key. Como ninguna de las dos soporta búsqueda por texto en su API, el filtrado por keyword se hace acá mismo, en memoria (`FiltroPorKeywords`: busca si alguna keyword aparece como substring en el título+descripción de la oferta).
- **GetOnBoard** y **Torre.ai** — están declaradas en el código pero la integración real **no está implementada todavía**; siempre devuelven "no disponible".

Si alguna fuente falla o tarda más de 10s, no rompe la búsqueda: simplemente aporta cero resultados (`onErrorReturn`).

### 2.3 — Fuentes secundarias (solo si hace falta)

Acá es donde entran las API keys que configuraste (Adzuna, Jooble). Solo se consultan **si las primarias trajeron menos de 5 ofertas relevantes** (`UMBRAL_MINIMO_RELEVANTES = 5`) — es un ahorro deliberado de cuota, porque estas sí tienen límites de uso real:

- **Adzuna** — necesita `ADZUNA_APP_ID` + `ADZUNA_APP_KEY`, y solo soporta un listado fijo de países. Arma `GET /v1/api/jobs/{pais}/search/1?what=<keywords>`.
- **Jooble** — necesita `JOOBLE_API_KEY`. Es un `POST /api/{key}` con `{keywords, location}` en el body.
- **JSearch (RapidAPI)** — tenés la key configurada pero **no existe todavía el cliente que la use**. Configurarla hoy no hace nada.

Ninguna de las dos (Adzuna/Jooble) está verificada contra la API real en este entorno — están implementadas siguiendo la documentación pero nunca se probaron con credenciales reales hasta ahora. Vale la pena hacer una búsqueda de prueba después de este reinicio para confirmar que devuelven resultados coherentes.

### 2.4 — Scoring, tope y guardado

Cada oferta recibe un **score de compatibilidad barato** (sin IA, `ScoreCompatibilidadOferta`), pensado para rankear rápido, no para un análisis profundo:

| Coincidencia | Puntos |
|---|---|
| Palabra del rol buscado aparece en el puesto | +40 |
| Industria de interés o pilar de contenido aparece en puesto+descripción | +30 |
| Modalidad (remoto/híbrido/presencial) coincide exacto | +20 |
| País/región de interés coincide | +10 |

Una oferta se considera "relevante" a partir de 30 puntos — ese umbral es el que decide si hace falta ir a buscar a las fuentes secundarias, y también qué cuenta como resultado bueno para el paso 5.

Con todos los resultados combinados: se ordenan por score, se recortan a un máximo de **10 ofertas por búsqueda**, se borra el caché viejo con ese mismo hash y se guardan las nuevas en `ofertas_cache`. Ojo: esa tabla es **global**, no por usuario — si dos usuarios tienen las mismas keywords/región/país, comparten la misma caché.

---

## Paso 3 — Lo que ve el usuario

El resultado se devuelve rankeado por score, filtrado por plataforma de origen si el usuario pidió una en particular, y sin exponer de qué fuente interna vino cada oferta.

---

## Paso 4 — Análisis profundo de una oferta puntual (opcional, con Claude)

Cuando el usuario elige una oferta puntual y pega su texto (o pega una URL — nunca de LinkedIn, eso se corta explícitamente por la regla de "nunca actuar dentro de una plataforma de empleo"), `POST /api/ofertas/analizar` hace **una sola llamada a Claude** que devuelve: score de compatibilidad, mensaje sugerido para el reclutador, tipo/valor de contacto detectado, y una recomendación de si vale la pena contactar. Esto es distinto y más caro que el scoring barato del paso 2 — por eso solo corre bajo demanda, oferta por oferta.

---

## Paso 5 — Auto-mantenimiento de las keywords (cada 20 búsquedas, sin cron)

No hay un job periódico. En cambio, cada vez que el paso 2 termina una búsqueda fresca (no servida desde caché), se llama a `KeywordServicio.evaluarPeriodicamenteSiCorresponde(usuarioId)`, que solo actúa **cuando el total de búsquedas de ese usuario es múltiplo de 20**:

- **Desactiva** las keywords activas que en sus últimas 3+ búsquedas nunca trajeron ni una oferta relevante (`activa=false` — quedan en la tabla pero dejan de usarse).
- **Genera variantes nuevas** con Claude, inspiradas en las keywords que sí vinieron rindiendo bien, si hay alguna en esa situación.

Esto se registra por cada combinación keyword×fuente en `keywords_rendimiento` (cantidad de resultados y cuántos fueron relevantes) cada vez que se hace una búsqueda fresca — es el historial que alimenta esta evaluación.

---

## Resumen visual

```
Onboarding completo
      │
      ▼
POST /keywords/generar ──► Claude genera 8-15 keywords ──► guardadas en keywords_busqueda
      │
      ▼
GET /buscar (usuario pide ofertas)
      │
      ▼
¿hash(keywords+región+país) tiene caché <24h? ──sí──► devolver directo
      │no
      ▼
Consultar fuentes PRIMARIAS en paralelo (Arbeitnow, RemoteOK — sin key)
      │
      ▼
¿ofertas relevantes (score≥30) < 5? ──sí──► Consultar fuentes SECUNDARIAS (Adzuna, Jooble — con key)
      │
      ▼
Rankear por score, recortar a 10, guardar en ofertas_cache, registrar rendimiento por keyword
      │
      ▼
¿es búsqueda número 20, 40, 60... del usuario? ──sí──► desactivar keywords sin rendimiento
      │                                                  + generar variantes con Claude de las que rinden
      ▼
Mostrar ofertas rankeadas al usuario
      │
      ▼ (opcional, oferta por oferta)
POST /analizar ──► Claude: score + mensaje reclutador + datos de contacto
```
