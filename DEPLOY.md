# DEPLOY.md — Cómo levantar el proyecto (local y producción)

> Este documento explica cómo correr el proyecto en desarrollo local y cómo desplegarlo en producción. La arquitectura y el porqué de cada elección de stack viven en `SPEC.md` (sección 3) y `RESEARCH.md` — acá solo están los pasos concretos.

---

## 0. Arquitectura en una frase

Dos apps independientes + una base de datos:

```
frontend/ (Next.js)  →  backend/ (Spring Boot)  →  Postgres
   Vercel                Railway / Render / Fly.io      Neon / Railway / Render
```

El frontend nunca habla directo con Postgres ni con la API de Anthropic — todo pasa por el backend. El JWT vive en una cookie `httpOnly` que maneja Next.js server-side (ver `SPEC.md` sección 3), nunca en el JS del browser.

---

## 1. Prerrequisitos

| Herramienta | Versión | Para qué |
|---|---|---|
| Java (JDK) | 21 | Compilar y correr el backend |
| Maven | 3.9+ | Build del backend (o el wrapper `./mvnw` si se agrega más adelante) |
| Node.js | 20+ | Build y dev server del frontend |
| Docker | cualquiera reciente | Postgres local, y opcionalmente para probar la imagen del backend antes de subirla |
| Cuenta en un hosting de Postgres | — | Solo para producción (ver sección 3.1) |
| Cuenta en Railway/Render/Fly.io | — | Solo para producción, hosting del backend |
| Cuenta en Vercel | — | Solo para producción, hosting del frontend |

---

## 2. Deploy local (desarrollo)

### 2.1 Backend

```bash
cd backend

# 1) Levantar Postgres local (usa docker-compose.yml del propio backend/)
docker compose up -d

# 2) Variables de entorno mínimas para desarrollo — export en la terminal o un .env que cargues vos.
#    Sin ANTHROPIC_API_KEY los módulos que dependen de Claude (auditor, contenido, networking,
#    ofertas) responden 503 de forma controlada — el resto de la app funciona igual.
export ADMIN_EMAIL=admin@ejemplo.com
export ADMIN_PASSWORD_INICIAL=cambiame123
export JWT_SECRET=un-secreto-largo-de-desarrollo-minimo-256-bits-para-firmar-el-token-jwt
# export ANTHROPIC_API_KEY=sk-ant-...   # opcional, sin esto el resto de la app funciona igual

# 3) Levantar el backend (Flyway migra el schema automáticamente al arrancar)
mvn spring-boot:run
```

Con esto el backend queda en `http://localhost:8080` (Swagger UI en `/swagger-ui.html`), y `BootstrapUsuarioAdmin` crea el usuario único la primera vez que la tabla `usuarios` está vacía, usando `ADMIN_EMAIL`/`ADMIN_PASSWORD_INICIAL`.

Para parar Postgres: `docker compose down` (o `docker compose down -v` si además querés borrar los datos).

### 2.2 Frontend

```bash
cd frontend
npm install

# frontend/.env.local — ya existe en el repo apuntando al backend local:
# BACKEND_API_URL=http://localhost:8080

npm run dev
```

Frontend en `http://localhost:3000`. Iniciá sesión con el `ADMIN_EMAIL`/`ADMIN_PASSWORD_INICIAL` que hayas usado al levantar el backend.

### 2.3 Verificación rápida de que todo levantó bien

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ejemplo.com","password":"cambiame123"}'
# debe devolver {"token":"..."}
```

Si eso responde, abrí `http://localhost:3000/login` en el navegador y entrá con las mismas credenciales.

---

## 3. Deploy en producción

`SPEC.md` sección 3 deja el hosting concreto abierto ("a definir en la primera sesión de desarrollo"). Lo que sigue es la combinación recomendada — gratis o casi gratis para uso personal, con buen soporte nativo para cada pieza del stack — pero cualquiera de las alternativas de `SPEC.md` funciona igual de bien; solo cambian los pasos de esta sección.

| Capa | Recomendado | Alternativas válidas (`SPEC.md` sección 3) |
|---|---|---|
| Postgres | **Neon** (serverless, tier gratis generoso, connection string estándar) | Railway, Render |
| Backend | **Railway** (Dockerfile ya incluido en `backend/Dockerfile`) | Render, Fly.io |
| Frontend | **Vercel** (integración nativa con Next.js) | — (es la única que pide `SPEC.md`) |

### 3.1 Base de datos — Neon

1. Crear cuenta en [neon.tech](https://neon.tech) y un proyecto nuevo (elegir una región cercana a donde vaya a estar el backend, para latencia).
2. Neon da un connection string tipo `postgresql://usuario:password@host/dbname?sslmode=require`. Separar esa URL en las 3 variables que usa el backend:
   - `DB_URL=jdbc:postgresql://<host>/<dbname>?sslmode=require`
   - `DB_USUARIO=<usuario>`
   - `DB_PASSWORD=<password>`
3. No hace falta correr las migraciones a mano — Flyway las aplica automáticamente la primera vez que el backend arranca contra esta base (`spring.flyway.enabled: true` en `application.yml`).

### 3.2 Backend — Railway

Railway detecta el `Dockerfile` de `backend/` automáticamente si se le indica esa carpeta como root del servicio.

1. En Railway: **New Project → Deploy from GitHub repo**, elegir este repo.
2. En la configuración del servicio, **Root Directory** → `backend`. Railway va a usar `backend/Dockerfile` para el build (confirmado localmente con `docker build` — ver nota al final de esta sección).
3. Cargar las variables de entorno del servicio (ver tabla completa en la sección 4) — como mínimo: `DB_URL`, `DB_USUARIO`, `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_INICIAL`, `CORS_ORIGEN_PERMITIDO` (la URL de Vercel del paso 3.3, una vez que la tengas).
4. Railway expone el servicio en un dominio propio tipo `algo.up.railway.app` — ese es el `BACKEND_API_URL` que va a necesitar el frontend.
5. Verificar que levantó: `curl https://<tu-dominio-railway>/swagger-ui.html` debería responder 200.

> El `Dockerfile` se armó y se probó en esta sesión con `docker build` + `docker run` contra un Postgres real (migró el schema y el login funcionó) — no es un archivo teórico, ya se confirmó que funciona antes de documentarlo acá.

**Alternativa Render:** mismo Dockerfile, servicio tipo "Web Service", root directory `backend`, mismas variables de entorno. **Alternativa Fly.io:** `fly launch` desde `backend/` detecta el Dockerfile solo; `fly secrets set` para las variables de entorno.

### 3.3 Frontend — Vercel

1. En Vercel: **Add New → Project**, importar este repo.
2. **Root Directory** → `frontend`. Vercel detecta Next.js automáticamente (build command y output quedan por default).
3. Variable de entorno del proyecto: `BACKEND_API_URL=https://<tu-dominio-de-railway>` (la URL del paso 3.2).
4. Deploy. Vercel da un dominio tipo `tu-proyecto.vercel.app`.
5. Volver a Railway y setear `CORS_ORIGEN_PERMITIDO=https://tu-proyecto.vercel.app` en las variables del backend (si el backend ya estaba desplegado, va a necesitar reiniciar para tomar el cambio) — sin esto el browser bloquea las llamadas del frontend al backend por CORS.

### 3.4 Orden recomendado para el primer deploy

Base de datos (3.1) → backend (3.2) → copiar la URL del backend → frontend (3.3) → volver al backend y setear `CORS_ORIGEN_PERMITIDO` con la URL real de Vercel (3.3, paso 5).

---

## 4. Variables de entorno — referencia completa

### Backend

| Variable | Obligatoria | Descripción |
|---|---|---|
| `DB_URL` | Sí | JDBC URL de Postgres, ej. `jdbc:postgresql://host:5432/db?sslmode=require` |
| `DB_USUARIO` | Sí | Usuario de Postgres |
| `DB_PASSWORD` | Sí | Password de Postgres |
| `JWT_SECRET` | Sí | Secreto para firmar los JWT — mínimo 256 bits. **Generar uno propio en producción**, nunca usar el default de `application.yml`. Ej: `openssl rand -base64 48` |
| `ADMIN_EMAIL` | Sí | Email del único usuario de la app — se usa para crear la fila de `usuarios` la primera vez que arranca con la tabla vacía |
| `ADMIN_PASSWORD_INICIAL` | Sí | Password inicial de ese usuario — **cambiarla después del primer login no es posible desde la UI todavía** (no hay endpoint de cambio de password), así que elegir una password real de entrada, no un placeholder |
| `CORS_ORIGEN_PERMITIDO` | Sí | Origen exacto permitido por CORS — la URL del frontend deployado (`https://tu-proyecto.vercel.app`, sin barra final) |
| `ANTHROPIC_API_KEY` | No | Sin esto, auditor/contenido/networking(mensajes)/ofertas(keywords y análisis) responden 503 de forma controlada — el resto de la app funciona igual |
| `ANTHROPIC_MODELO` | No | Default `claude-sonnet-5` |
| `ANTHROPIC_MAX_TOKENS` | No | Default `2048` |
| `GETONBOARD_API_KEY` | No | Sin implementar todavía (ver `PROGRESO.md`) — no tiene efecto aunque se configure |
| `TORRE_API_KEY` | No | Sin implementar todavía (ver `PROGRESO.md`) — no tiene efecto aunque se configure |
| `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` | No | Sin esto, esa fuente de ofertas se saltea con gracia |
| `JOOBLE_API_KEY` | No | Sin esto, esa fuente de ofertas se saltea con gracia |
| `JSEARCH_RAPIDAPI_KEY` | No | Reservada, todavía no se usa (ver `PROGRESO.md`) |

### Frontend

| Variable | Obligatoria | Descripción |
|---|---|---|
| `BACKEND_API_URL` | Sí | URL completa del backend deployado, sin barra final |

---

## 5. Checklist post-deploy

- [ ] `POST /api/auth/login` contra el backend de producción devuelve un token con las credenciales de `ADMIN_EMAIL`/`ADMIN_PASSWORD_INICIAL`.
- [ ] El login funciona desde el frontend deployado (confirma que `BACKEND_API_URL` y `CORS_ORIGEN_PERMITIDO` están bien cruzados).
- [ ] `GET /swagger-ui.html` del backend responde 200.
- [ ] Completar el onboarding (bloque 1) desde el frontend de producción — confirma que Flyway migró bien y que el `DB_URL` es correcto.
- [ ] Si se configuró `ANTHROPIC_API_KEY`: probar el auditor de perfil con un campo real y confirmar que devuelve una sugerencia (no un 503).
- [ ] Revisar que `JWT_SECRET` y `ADMIN_PASSWORD_INICIAL` de producción **no** sean los mismos valores usados en desarrollo local.

---

## 6. Troubleshooting

**El frontend no puede hacer login / errores de CORS en la consola del navegador.**
`CORS_ORIGEN_PERMITIDO` del backend no coincide exactamente con el dominio del frontend (incluye protocolo `https://`, sin barra final, sin `www.` si el dominio real no lo tiene).

**El backend arranca pero Flyway falla con "checksum mismatch".**
Alguna migración de `backend/src/main/resources/db/migration/` se editó después de haber corrido ya en esa base. Las migraciones de Flyway son inmutables una vez aplicadas — si hace falta corregir algo, se agrega una migración nueva (`V10__...`), nunca se edita una vieja.

**`DataBufferLimitException` al buscar ofertas.**
Ya solucionado en el código (`maxInMemorySize` subido a 5MB en cada cliente de `com.proyecto.ofertas.fuentes`, ver `PROGRESO.md`) — si vuelve a aparecer con una fuente nueva, es la misma causa: la respuesta de esa API supera el límite default de `WebClient`.

**El usuario admin no se crea / no puedo loguear en un ambiente nuevo.**
`BootstrapUsuarioAdmin` solo crea la fila si la tabla `usuarios` está vacía. Si se apuntó por error a una base que ya tenía datos, no va a crear nada — confirmar con `SELECT * FROM usuarios;` contra esa base.

**Actualizar el backend deployado con cambios nuevos.**
Railway/Render/Fly.io redeployan solos en cada push a la rama conectada (o manualmente desde su dashboard) — no hace falta ningún paso manual de migración, Flyway aplica las migraciones nuevas que encuentre al arrancar.
