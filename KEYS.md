# Keys y variables de entorno

> Checklist de qué falta configurar para que todo el sistema funcione. Fuente técnica completa: `documentacion/SPEC.md` sección 13. Este archivo es el resumen accionable — "qué falta y qué se rompe si no lo configuro".

**Cómo lo armé:** no existe ningún archivo `.env` ni `application-local.yml` en el repo (están en `.gitignore` a propósito, y nunca se creó ninguno) — así que no hay ningún secreto persistido en el proyecto que yo pueda leer. Tampoco pude leer las variables de entorno del proceso del backend que está corriendo ahora mismo (el classifier de permisos de Claude Code bloqueó esa acción por tocar información potencialmente sensible). Lo de abajo sale de: qué tiene default en `application.yml`, qué default falta, y qué dice el código de cada módulo que pasa cuando la key está vacía. Para confirmar en 5 segundos si una key puntual está seteada en la sesión de terminal donde arrancás el backend, sin exponer su valor:
> ```bash
> [ -n "$ANTHROPIC_API_KEY" ] && echo "seteada" || echo "vacía"
> ```
> (cambiá el nombre de la variable por la que quieras chequear).

---

## 1. Imprescindible — sin esto, la mitad del sistema no arranca

| Variable | Para qué | Estado |
|---|---|---|
| `ANTHROPIC_API_KEY` | Motor de IA (Claude) de **todo** lo que genera texto: auditor de perfil, generador de contenido, keywords automáticas de Ofertas, análisis de oferta puntual, análisis de contacto, mensaje de reconexión y guía de búsqueda de Networking. | **Probablemente vacía.** No hay ningún `.env` en el repo que la contenga, y todas las entradas anteriores de `documentacion/PROGRESO.md` la marcan como no configurada. Sin ella, cada uno de esos endpoints falla limpio con `503 ClaudeNoConfiguradoExcepcion` (no rompe el resto de la app, pero esas funciones puntuales no sirven). |

Sacala de la consola de Anthropic (la misma cuenta con la que se paga la API de Claude).

---

## 2. Fuentes externas de ofertas (`documentacion/SPEC.md` sección 5) — cada una es opcional, "se saltea con gracia" si falta

Antes de configurar nada acá, importante: **dos de las seis fuentes previstas todavía no están implementadas**, así que su key no hace nada por ahora aunque la configures.

| Variable | Fuente | Estado del código | Qué pasa si la configurás |
|---|---|---|---|
| `ADZUNA_APP_ID` + `ADZUNA_APP_KEY` | Adzuna (agregador generalista, fuerte en Norteamérica/Europa) | Implementado, pero **nunca probado contra la API real** (sin key en este entorno de desarrollo) — el propio código lo marca como "ADVERTENCIA HONESTA" en `AdzunaCliente.java`. | Se activa. Revisar que el mapeo de campos ande bien contra la respuesta real antes de confiar en los resultados. |
| `JOOBLE_API_KEY` | Jooble (mejor cobertura geográfica, 60+ países) | Implementado, mismo caso que Adzuna: sin probar contra la API real todavía (`JoobleCliente.java`). | Se activa, mismo caveat de verificar el mapeo. |
| `GETONBOARD_API_KEY` | Get on Board (portal tech curado LatAm/remoto) | **No implementado.** `GetOnBoardCliente.estaDisponible()` devuelve `false` fijo — `buscar()` siempre devuelve vacío. | **No hace nada todavía**, aunque la configures (queda un warning en el log nomás). |
| `TORRE_API_KEY` | Torre.ai (red de talento remoto/LatAm) | **No implementado**, mismo caso que Get on Board (`TorreCliente.java`). | **No hace nada todavía.** |
| `JSEARCH_RAPIDAPI_KEY` | JSearch (RapidAPI) | Ni siquiera existe la clase cliente — solo está declarada en `PropiedadesFuentesOfertas` sin ningún componente que la use. | No hace nada, no está ni empezado. |

**Las que ya funcionan sin ninguna key** (no hace falta hacer nada): **Arbeitnow** y **RemoteOK** — feeds públicos 100% remoto, sin autenticación. Son las únicas dos fuentes que se probaron contra la API real durante el desarrollo.

**Conclusión práctica de esta sección:** si querés más volumen/cobertura de ofertas ahora mismo, las únicas dos keys que valen la pena configurar hoy son `ADZUNA_APP_ID`/`ADZUNA_APP_KEY` y `JOOBLE_API_KEY` (y conviene probarlas con cuidado, no están verificadas contra la API real). `GETONBOARD_API_KEY`, `TORRE_API_KEY` y `JSEARCH_RAPIDAPI_KEY` quedan pendientes de que alguien implemente el cliente — configurarlas ahora es esfuerzo perdido.

---

## 3. Ya tienen un default que funciona para desarrollo local — no hace falta tocar nada

Estas están resueltas en `backend/src/main/resources/application.yml` con un valor por defecto. Andan tal cual para correr el proyecto en tu máquina; **si en algún momento se despliega a un entorno real, hay que cambiarlas** (quedó documentado en el propio `application.yml`).

| Variable | Default actual | Cambiar antes de producción por |
|---|---|---|
| `DB_URL` / `DB_USUARIO` / `DB_PASSWORD` | `jdbc:postgresql://localhost:5432/automatizacion_laboral` / `postgres` / `postgres` | Credenciales reales del Postgres de producción (todavía sin definir — ver "Pendiente / próximos pasos" de varias entradas de `PROGRESO.md`, sigue sin resolverse el hosting). |
| `JWT_SECRET` | Un string fijo de ejemplo (`cambiar-este-secreto-en-produccion...`) | Un secreto real de al menos 256 bits — el comentario del propio `application.yml` ya lo marca como "cambiar en producción". |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_INICIAL` | `admin@ejemplo.com` / `cambiame` | Solo importan la primera vez que arranca con la tabla `usuarios` vacía (bootstrap). Si ya te registraste con tu cuenta real, esto ya no importa. |
| `CORS_ORIGEN_PERMITIDO` | `http://localhost:3000` | La URL real del frontend en producción. |

---

## 4. Frontend

| Variable | Dónde | Estado |
|---|---|---|
| `BACKEND_API_URL` | `frontend/.env.local` | **Ya configurada** (`http://localhost:8080`) — no hace falta tocar nada para desarrollo local. En producción, hay que apuntarla al backend real. |

---

## Resumen de una línea

Para que **el sistema completo** (auditor, generador de contenido, análisis de ofertas/contactos, keywords automáticas) funcione hoy, la única key que realmente falta es **`ANTHROPIC_API_KEY`**. Todo lo demás, o ya tiene un default que sirve para desarrollo local, o es opcional (Ofertas ya funciona con Arbeitnow/RemoteOK sin ninguna key), o todavía no tiene código del lado del backend que la use.
