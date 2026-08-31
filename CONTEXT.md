# Progreso técnico del proyecto

## [18/08/2026] — Setup inicial del repo, auth JWT y login end-to-end

**Hecho:**
- Se inicializó el repositorio git en la raíz y se crearon los documentos obligatorios: `CLAUDE.md` (instrucciones de bootstrap para futuras sesiones — responde la duda de `documentacion/DUDAS.md` sobre cómo una sesión nueva sabe qué leer), `PROGRESO.md` y `CAMBIOS.md`.
- **Backend** (`backend/`, Spring Boot 3.3.4 + Java 21 + Maven):
  - Estructura de paquetes completa según `documentacion/SPEC.md` sección 4 (`config`, `auth`, `onboarding`, `teoria`, `auditor`, `contenido`, `ofertas/fuentes`, `networking`, `claude`, `common`) — la mayoría vacíos todavía, listos para las próximas sesiones.
  - `docker-compose.yml` con Postgres 16 local para desarrollo.
  - Migración Flyway `V1__crear_tabla_usuarios.sql` (tabla `usuarios`, según `SPEC.md` sección 3).
  - Autenticación completa: `Usuario` (entidad), `UsuarioRepository`, `UsuarioDetailsServicio`, `JwtServicio` (firma/valida con jjwt, token de 7 días), `JwtFiltroAutenticacion` (filtro stateless), `SeguridadConfig` (Spring Security: CORS, sin CSRF, sin sesión de servidor), `AuthControlador` (`POST /api/auth/login`), `BootstrapUsuarioAdmin` (`CommandLineRunner` que crea la única fila de `usuarios` a partir de `ADMIN_EMAIL`/`ADMIN_PASSWORD_INICIAL` si la tabla está vacía).
  - `OpenApiConfig` (Swagger UI en `/swagger-ui.html`).
  - Test unitario `JwtServicioTest` (generación/validación de token, token inválido) — JUnit 5, sin mocks porque no hace falta.
  - **Verificado end-to-end:** `mvn compile`, `mvn test` (2/2 tests OK), la app levanta contra Postgres real vía Docker, Flyway migra correctamente, `POST /api/auth/login` devuelve JWT válido con las credenciales de bootstrap, rechaza credenciales incorrectas (401) y bloquea rutas protegidas sin token (403).
- **Frontend** (`frontend/`, Next.js 16 + TypeScript + Tailwind v4, App Router):
  - Scaffold con `create-next-app`, limpiado de boilerplate (SVGs de ejemplo, README genérico).
  - `lib/tipos.ts`, `lib/api-cliente.ts` (wrapper de fetch server-side hacia el backend), `lib/auth.ts` (nombre de cookie y helper para leerla).
  - `app/api/auth/login/route.ts` y `app/api/auth/logout/route.ts`: proxy server-side que llama al backend y guarda/borra el JWT en una cookie `httpOnly` (`sesion_token`) — nunca llega al JS del cliente, según `SPEC.md` sección 3.
  - `app/login/page.tsx`: formulario de login.
  - `src/proxy.ts` (antes `middleware.ts` — Next.js 16 renombró la convención a `proxy`, ver "Decisiones técnicas" abajo): protege todas las rutas salvo `/login` y `/api/auth/*`.
  - `components/BarraNavegacion.tsx`: nav con los links a los módulos futuros (teoría, onboarding, perfil, contenido, ofertas, networking) y botón de logout.
  - `app/page.tsx`: home provisorio que confirma la sesión iniciada.
  - **Verificado end-to-end:** `npx tsc --noEmit` limpio, `npx eslint .` limpio, `npm run build` (producción) limpio, y flujo completo probado con curl: sin cookie `/` redirige a `/login` (307), login correcto setea cookie httpOnly con JWT real del backend, con cookie `/` devuelve 200, login con password incorrecta devuelve 401.

**Decisiones técnicas tomadas:**
- **Hosting de Postgres (prod):** queda pendiente de elegir entre Neon/Railway/Render en una sesión futura cuando se despliegue — por ahora desarrollo 100% local vía Docker Compose (`backend/docker-compose.yml`). Documentado acá para no repetir la decisión de `SPEC.md` sección 3 que la dejaba abierta.
- **Hosting del backend (prod):** también pendiente de decisión real de despliegue; no bloquea el desarrollo local.
- **Lombok:** se agregó como dependencia opcional del backend aunque `SPEC.md` no lo menciona explícitamente — reduce boilerplate de getters/setters sin romper ninguna convención del proyecto. Si en algún momento se decide no usarlo, se puede sacar del `pom.xml` sin tocar el resto (todavía no se usó en las clases de auth, que están escritas a mano con getters explícitos para no mezclar estilos en el primer commit).
- **JWT:** se usa `jjwt` (io.jsonwebtoken) en vez de la integración `spring-security-oauth2` u otra librería, por ser la opción más liviana y estándar para firmar/validar tokens sin acoplarse a un proveedor de identidad externo — no hace falta OAuth2 completo para un solo usuario.
- **Bootstrap del usuario único:** en vez de un endpoint de registro (que no debería existir en una app de un solo usuario), se agregó un `CommandLineRunner` que crea la fila de `usuarios` al arrancar si la tabla está vacía, leyendo `ADMIN_EMAIL`/`ADMIN_PASSWORD_INICIAL` de variables de entorno. Es una decisión no cubierta explícitamente en `SPEC.md`.
- **Next.js 16 renombró `middleware.ts` a `proxy.ts`:** el conocimiento base de Claude tiene a `middleware.ts` como la convención vigente, pero la versión instalada (16.3.1) la deprecó a favor de `proxy.ts` (mismo comportamiento, export `proxy` en vez de `middleware`). Se usó la convención nueva. Next.js además regenera automáticamente `AGENTS.md`/`CLAUDE.md` dentro de `frontend/` en cada `next dev` con notas de estas breaking changes — se desactivó con `agentRules: false` en `next.config.ts` porque el repo ya tiene un único `CLAUDE.md` en la raíz que cubre todo el monorepo (frontend + backend) y dos archivos de instrucciones compitiendo generaría confusión.
- **CAMBIOS.md:** los 4 pedidos que estaban en `documentacion/DUDAS.md` (filtro solo-LinkedIn, mecanismo del propio `CAMBIOS.md`, análisis de contacto por IA, checkboxes de formato de contenido) ya habían sido incorporados directamente a `SPEC.md`/`RESEARCH.md` antes de esta sesión, así que `CAMBIOS.md` arranca sin pendientes — esos ítems se implementan como parte normal del roadmap, no como items sueltos de backlog.

**Pendiente / próximos pasos:**
- Roadmap `SPEC.md` sección 12, paso 2: **Onboarding de marca personal** (wizard de 5 bloques, tabla `perfil_marca_personal`, indicador de progreso segmentado) — no depende de ninguna API externa, es el siguiente paso lógico.
- Paso 3: **Página teórica** (contenido estático curado — sección 11 de `SPEC.md`).
- Confirmar con el usuario la elección real de hosting (Postgres administrado + hosting del backend) cuando se llegue a la etapa de despliegue.
- Cambiar `ADMIN_PASSWORD_INICIAL` del `.env` local por una contraseña real la primera vez que se use fuera de este entorno de prueba (ahora mismo el backend corrió con `cambiame123` solo para la verificación de esta sesión, y sigue en la base de datos local — cambiarla antes de exponer el backend fuera de `localhost`).
- El contenedor de Postgres (`automatizacion_laboral_postgres`) quedó corriendo en Docker local al cierre de la sesión, con el usuario de bootstrap ya creado — se puede parar con `docker compose down` en `backend/` si no se va a seguir trabajando de inmediato.

**Bloqueos o dudas (si aplica):**
- Ninguno. La imagen de referencia del indicador de progreso del onboarding (pendiente en `documentacion/RESEARCH.md` sección 13) sigue sin llegar — se va a implementar con el diseño por defecto descrito en `SPEC.md` sección 6.3 hasta que el usuario la comparta.

---

## [18/08/2026] — Onboarding de marca personal (wizard de 5 bloques)

**Hecho:**
- Roadmap `SPEC.md` sección 12, paso 2, completo.
- **Backend:**
  - Migración Flyway `V2__crear_tabla_perfil_marca_personal.sql` (tabla `perfil_marca_personal`, `SPEC.md` sección 6.4), con los campos de tipo lista (`industrias_interes`, `pilares_contenido`, etc.) como `text[]`.
  - Entidad `PerfilMarcaPersonal` — primera clase del proyecto que usa **Lombok** (`@Getter @Setter @NoArgsConstructor`) dado el volumen de campos (20+); los arrays Postgres se mapean con el soporte nativo de Hibernate 6 (`@JdbcTypeCode(SqlTypes.ARRAY)`), sin librerías adicionales.
  - `PerfilMarcaPersonalRepository`, DTOs por bloque (`Bloque1Request`...`Bloque5Request`, con `@NotBlank`/`@Min`/`@Max` donde aplica) y `PerfilMarcaPersonalRespuesta` (vista completa para precargar el wizard).
  - `PerfilMarcaPersonalServicio`: al ser una app de un solo usuario, la tabla tiene a lo sumo una fila (igual que `usuarios`); el bloque 1 la crea, los bloques 2-5 solo la editan y rechazan con `IllegalStateException` (409) si todavía no existe. `bloques_completados` guarda el bloque más alto alcanzado (`Math.max`), no un contador ciego — editar un bloque anterior ya completado no hace retroceder el indicador de progreso.
  - `PerfilMarcaPersonalControlador`: `GET /api/onboarding/perfil` (404 si no se completó el bloque 1) y `PUT /api/onboarding/perfil/bloque/{1..5}`.
  - `ManejadorExcepciones` (`@RestControllerAdvice`, nuevo en `common/`): centraliza errores de validación (400 con detalle por campo), `PerfilInexistenteExcepcion` (404) e `IllegalStateException` (409) — antes cada controller hubiese tenido que manejar esto por su cuenta.
  - Test unitario `PerfilMarcaPersonalServicioTest` (JUnit + Mockito, 4 casos): creación en bloque 1, que editar un bloque anterior no hace retroceder `bloques_completados`, que guardar un bloque sin haber completado el 1 lanza excepción, y que pedir el perfil sin haberlo creado lanza `PerfilInexistenteExcepcion`.
  - **Verificado end-to-end:** `mvn test` (6/6 tests OK, incluidos los de la sesión anterior), y contra Postgres real: Flyway migra V2, `GET /perfil` da 404 en blanco, `PUT bloque/1` crea el perfil con `bloquesCompletados=1`, `PUT bloque/1` con `objetivoPrincipal` vacío da 400, `PUT bloque/5` salta directo a `bloquesCompletados=5`, y `PUT bloque/2` después no lo hace retroceder — arrays (`industriasInteres`, etc.) persisten y se leen bien como JSON.
- **Frontend:**
  - `lib/tipos.ts`: tipos `PerfilMarcaPersonal` y `Bloque1Datos`...`Bloque5Datos` reflejando los DTOs del backend.
  - `app/api/onboarding/perfil/bloque/[n]/route.ts`: único proxy nuevo necesario — reenvía el `PUT` de cada bloque agregando el JWT desde la cookie httpOnly. La lectura (`GET /api/onboarding/perfil`) no necesitó proxy propio: la página del wizard es un server component que llama al backend directo con el token, así que no se creó una ruta sin uso.
  - `components/IndicadorProgreso.tsx`: componente reutilizable `<IndicadorProgreso pasos={5} pasoActual={n} etiquetas={[...]} />` tal como pide `SPEC.md` sección 6.3 — separado del wizard a propósito para poder cambiarle el estilo visual el día que llegue la imagen de referencia (todavía pendiente) sin tocar la lógica.
  - `components/onboarding/CamposFormulario.tsx`: primitivas de formulario reutilizables (`CampoTexto`, `CampoTextoLargo`, `CampoLista` — listas separadas por coma, sin librería de tags —, `CampoSelect`, `CampoCheckboxGroup`).
  - `components/onboarding/AsistenteOnboarding.tsx`: el wizard en sí — arranca en el primer bloque incompleto (`bloquesCompletados + 1`) si ya hay perfil guardado, guarda bloque por bloque contra el backend antes de avanzar, muestra el texto de importancia de `SPEC.md` sección 6.1 **tal cual** (solo en el bloque 1), y usa el catálogo de formatos de contenido de `SPEC.md` sección 8.4 en el bloque 5.
  - `app/onboarding/page.tsx`: server component que precarga el perfil existente (o `null` si da 404) y se lo pasa al wizard.
  - **Verificado end-to-end:** `tsc --noEmit`, `eslint` y `next build` limpios; flujo completo simulado con curl contra el frontend real (login → cookie → `GET /onboarding` en 200 con el mensaje de importancia visible en bloque 1 → `PUT` bloque 1 y 2 vía proxy → el HTML servido después arranca directo en "Bloque 3" → bloque inválido (6) da 400 → sin cookie, el proxy (`src/proxy.ts`) redirige a `/login` antes de llegar al route handler).

**Decisiones técnicas tomadas:**
- **Lombok a partir de esta entidad:** `Usuario` se había escrito a mano en la sesión anterior para no mezclar estilos en el primer commit; con 20+ campos en `PerfilMarcaPersonal` el costo de no usarlo (60+ líneas de getters/setters) superaba el beneficio de la consistencia. Las entidades grandes futuras van a usar Lombok; `Usuario` se puede migrar más adelante si se quiere unificar, pero no es urgente.
- **`bloques_completados` como máximo alcanzado, no contador ciego:** decisión no explicitada en `SPEC.md` — la alternativa obvia (incrementar en cada `PUT`) rompería el indicador de progreso apenas el usuario vuelva a editar un bloque anterior después de haber terminado el wizard, algo que `SPEC.md` sección 7.3 (auditor) ya deja claro que es un flujo esperado ("repetible en cualquier momento") y que aplica también acá por analogía.
- **Los bloques 2-5 no crean el perfil por su cuenta:** si se guardan fuera de orden sin haber pasado por el bloque 1 (que tiene el único campo `NOT NULL`), se rechaza con 409 en vez de crear una fila a medio completar con datos inconsistentes. En la práctica el wizard del frontend no permite este camino, pero la API lo valida igual por si se llama directo.
- **`ManejadorExcepciones` centralizado:** se creó recién ahora (no en la sesión de auth) porque es la primera vez que aparece validación de negocio real más allá de credenciales. Va a ir absorbiendo las excepciones de los próximos módulos en vez de que cada controller repita `try/catch`.
- **No se creó un proxy `GET /api/onboarding/perfil` en el frontend:** a diferencia del `PUT` por bloque (que lo dispara un client component y necesita el JWT que solo el servidor tiene), la lectura inicial la hace el server component de la página directamente contra el backend — agregar un proxy sin ningún llamador hubiese sido código muerto.

**Pendiente / próximos pasos:**
- Roadmap `SPEC.md` sección 12, paso 3: **Página teórica** (contenido estático curado — sección 11 de `SPEC.md`: conceptos de empleabilidad/marca personal/networking + bibliografía). No depende de ninguna API externa.
- Curar y cargar el contenido real de `conceptos_teoricos` y `bibliografia` (trabajo de contenido, no de código — ver `SPEC.md` sección 11.2, que ya tiene el research hecho en `RESEARCH.md` sección 9).
- Sigue pendiente la imagen de referencia del indicador de progreso (se usó el diseño por defecto).
- Sigue pendiente confirmar hosting real de Postgres/backend para producción.
- El backend y el frontend quedaron detenidos al cierre de la sesión; Postgres sigue corriendo en Docker local con la tabla `perfil_marca_personal` vacía (se limpiaron los datos de prueba de esta sesión).

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [18/08/2026] — Reubicación de documentación + página teórica

**Hecho:**
- El usuario movió `SPEC.md`, `RESEARCH.md` y `DUDAS.md` de `documentacion/` a la raíz del repo (la carpeta `documentacion/` ya no existe). Se actualizó `CLAUDE.md` para reflejar la nueva ubicación y se dejó una nota explícita de que las entradas viejas de este mismo archivo que dicen `documentacion/SPEC.md` se refieren al archivo que ahora vive en la raíz.
- Roadmap `SPEC.md` sección 12, paso 3, completo: **página teórica**.
- **Backend:**
  - Migraciones `V3__crear_tablas_teoria.sql` (tablas `bibliografia` y `conceptos_teoricos`, `SPEC.md` sección 11.1) y `V4__seed_contenido_teorico.sql` (contenido curado a mano a partir de `RESEARCH.md` sección 9: 8 conceptos teóricos — CareerEDGE, framework de Hillage & Pollard, adaptabilidad de carrera de Savickas, Planned Happenstance de Krumboltz, presentación de uno mismo de Goffman, marca personal y empleabilidad percibida, lazos débiles de Granovetter, capital social de Bourdieu — y 8 referencias bibliográficas, con `bibliografia_relacionada` uniendo cada concepto a sus fuentes).
  - Entidades `Bibliografia` y `ConceptoTeorico` (con Lombok, siguiendo el patrón de la sesión anterior), repositorios, DTOs de respuesta (`ConceptoTeoricoRespuesta` trae la bibliografía relacionada ya resuelta como objetos completos, no como UUIDs sueltos), `TeoriaServicio` (resuelve `bibliografia_relacionada` contra un mapa en memoria) y `TeoriaControlador` (`GET /api/teoria/conceptos`, `GET /api/teoria/bibliografia`). Sin tests unitarios nuevos — es contenido estático de solo lectura, no hay lógica de negocio no trivial que cubrir (`SPEC.md` sección 0 solo pide tests para lógica de negocio real).
  - **Verificado end-to-end:** `mvn test` (6/6, sin regresiones), y contra Postgres real vía curl: Flyway migra V3 y V4 sin errores, `GET /api/teoria/conceptos` devuelve los 8 conceptos agrupados por categoría con su bibliografía embebida, `GET /api/teoria/bibliografia` devuelve las 8 referencias.
- **Frontend:**
  - `lib/tipos.ts`: tipos `ConceptoTeorico` y `ReferenciaBibliografica`.
  - `components/teoria/TarjetaConcepto.tsx`: tarjeta expandible (resumen siempre visible, contenido extendido + bibliografía al hacer clic en "Ver más") — `SPEC.md` sección 11.3.
  - `app/teoria/page.tsx`: server component que trae conceptos y bibliografía directo del backend (mismo patrón que `onboarding/page.tsx`: sin proxy propio porque no hay ningún client component que lo necesite), navegación por categoría con anchors, y una sección de bibliografía completa al final.
  - **Verificado end-to-end:** `tsc --noEmit`, `eslint` y `next build` limpios; contenido real confirmado con curl contra el frontend corriendo (login → `/teoria` en 200 con "CareerEDGE", los 5 títulos de categoría y "Never Eat Alone" presentes en el HTML servido).

**Decisiones técnicas tomadas:**
- **Categorías `busqueda_estrategica` y `bienestar_en_la_busqueda` sin contenido todavía:** el research de `RESEARCH.md` sección 9.1 no cubrió marcos teóricos específicos para esas dos categorías del enum. En vez de inventar contenido para no dejar el hueco, se documenta acá como pendiente de curaduría real, y el frontend muestra esas secciones igual (con un mensaje de "todavía no hay contenido curado acá") en vez de ocultarlas, para que no parezca un bug.
- **UUIDs fijos en el seed de bibliografía:** para poder referenciar cada libro/paper desde `bibliografia_relacionada` de los conceptos dentro de la misma migración SQL, se usaron UUIDs literales (`b1111111-...` en adelante) en vez de `gen_random_uuid()` — es la única forma de hacer el join en un solo paso sin una migración de dos fases.
- **Se agregó una sección de "bibliografía completa" al final de la página**, además de la bibliografía embebida por concepto — no estaba pedido explícitamente en `SPEC.md` sección 11.3, pero permite ver los libros que no quedaron vinculados a ningún concepto puntual (ej. *Designing Your Life*, *What Color Is Your Parachute?*) sin que quedaran invisibles en la UI.

**Pendiente / próximos pasos:**
- Roadmap `SPEC.md` sección 12, paso 4: **Auditor de perfil** — depende del cliente de la API de Anthropic (Claude), que todavía no existe en el backend. Es el próximo paso, ya en curso en esta misma sesión extendida.
- Curar contenido teórico real para `busqueda_estrategica` y `bienestar_en_la_busqueda` cuando haya research específico.
- Sigue pendiente la imagen de referencia del indicador de progreso del onboarding.
- Sigue pendiente confirmar hosting real de Postgres/backend para producción.
- `ANTHROPIC_API_KEY` no está configurada en este entorno de desarrollo — los módulos que la necesiten (auditor, generador de contenido, ofertas) se van a poder compilar y testear con mocks, pero la verificación end-to-end real contra la API de Anthropic va a quedar pendiente hasta que el usuario provea una key.

**Bloqueos o dudas (si aplica):**
- Ninguno por ahora — ver la nota de `ANTHROPIC_API_KEY` arriba, que va a limitar cuánto se puede verificar end-to-end en los próximos módulos.

---

## [18/08/2026] — Cliente de Claude + auditor de perfil

**Hecho:**
- Roadmap `SPEC.md` sección 12, paso 4, completo: **auditor de perfil**. Primer módulo que integra la API de Anthropic.
- **Backend — cliente de Claude (`com.proyecto.claude`):**
  - `PropiedadesAnthropic` (record, prefix `anthropic`: `apiKey`, `modelo` — default `claude-sonnet-5` —, `maxTokens`).
  - `AnthropicCliente`: wrapper de `RestClient` sobre `POST /v1/messages`. Expone `generarTexto(...)` (texto libre) y `generarJson(...)` (le pide a Claude JSON siguiendo un schema descrito en el prompt de sistema y lo parsea con Jackson) — este segundo método es genérico a propósito porque lo van a reusar el generador de contenido (autocrítica) y el análisis de contacto de ofertas, no solo el auditor.
  - Falla rápido y limpio con `ClaudeNoConfiguradoExcepcion` (→ 503) si `ANTHROPIC_API_KEY` está vacía, en vez de dejar que el 401 crudo de la API externa llegue confuso hasta el frontend. `RespuestaClaudeInvalidaExcepcion` (→ 502) si Claude no devuelve JSON parseable.
  - `extraerJson(...)` tolera que Claude envuelva la respuesta en un bloque \`\`\`json a pesar de que el prompt le pida no hacerlo.
  - Tests: `AnthropicClienteTest` (4 casos) — fail-fast sin API key, y extracción de JSON en sus 3 variantes (plano, envuelto en markdown, con espacios). No hay test de la llamada real a la API porque no hay `ANTHROPIC_API_KEY` en este entorno (ver sesión anterior).
- **Backend — auditor (`com.proyecto.auditor`):**
  - Migración `V5__crear_tabla_auditorias_perfil.sql`.
  - `ReglasPlataforma` (package-private): texto de reglas por plataforma inyectado en el prompt — el detalle real de peso por campo de LinkedIn (`RESEARCH.md` sección 4: headline 5x, skills primeras 3, etc.) vs. principios genéricos para el resto, tal como pide `SPEC.md` sección 7.1.
  - `AuditorServicio`: arma el prompt combinando reglas de plataforma + resumen del perfil de marca personal (incluida la línea roja, con instrucción explícita de nunca contradecirla), llama a `AnthropicCliente.generarJson(...)`, y persiste el resultado como una fila nueva de `auditorias_perfil` (nunca pisa una auditoría anterior — `SPEC.md` sección 7.3). Si todavía no se completó el onboarding, reusa `PerfilInexistenteExcepcion` (404) en vez de auditar sin contexto.
  - `AuditorControlador`: `POST /api/auditor/perfil`, `GET /api/auditor/perfil/historial` (con filtro opcional `?plataforma=&campo=`).
  - `ManejadorExcepciones` ampliado con los casos de Claude.
  - Tests: `AuditorServicioTest` (3 casos, Mockito) — persiste la evaluación de Claude, el prompt de sistema lleva la línea roja del perfil (verificado con `ArgumentCaptor`), y sin perfil no llama a Claude y propaga `PerfilInexistenteExcepcion`.
  - **Verificado end-to-end contra Postgres real:** Flyway migra V5 sin errores; sin onboarding → 404; con onboarding pero sin `ANTHROPIC_API_KEY` → 503 con mensaje claro y **nada se persiste** (el `save` ocurre después de la llamada a Claude, así que un fallo ahí no deja filas a medias); validación de `plataforma` vacía → 400.
- **Frontend:**
  - `lib/tipos.ts`: `AuditoriaSolicitud`, `AuditoriaRespuesta`.
  - `app/api/auditor/perfil/route.ts`: proxy del `POST` (necesario porque lo dispara un client component sin acceso al JWT).
  - `components/auditor/FormularioAuditoria.tsx`: selector de plataforma + campo (con catálogo de campos que cambia según la plataforma — específico para LinkedIn, genérico para el resto), textarea de contenido actual, resultado inline, y `router.refresh()` al guardar para que el historial (server component) se actualice.
  - `components/auditor/ListaHistorialAuditorias.tsx` + `app/perfil/page.tsx`: historial server-rendered, mismo patrón que onboarding/teoría (sin proxy de lectura porque no hace falta).
  - **Verificado end-to-end:** `tsc`, `eslint`, `next build` limpios; con curl contra el frontend real: `/perfil` carga con historial vacío, `POST` vía proxy devuelve el mismo 503 limpio que el backend (confirma que el proxy no absorbe ni oculta el status).

**Decisiones técnicas tomadas:**
- **`generarJson` genérico en `AnthropicCliente` en vez de un método específico del auditor:** ya se sabe que el generador de contenido (autocrítica, `SPEC.md` sección 8.1) y el análisis de contacto de ofertas (`SPEC.md` sección 9.8) van a necesitar el mismo patrón de "pedirle JSON a Claude y parsearlo" — construirlo genérico ahora evita repetirlo tres veces.
- **El `save` de la auditoría ocurre después de la llamada a Claude, no antes:** así, si la llamada falla (sin API key, o cualquier error de red), no queda una fila con estado a medias en la base — el historial solo refleja auditorías que efectivamente se completaron.
- **`ReglasPlataforma` como clase package-private, no un enum ni una tabla:** es texto fijo que solo usa `AuditorServicio`; no hay necesidad de exponerlo ni de un modelo de datos para dos casos (LinkedIn vs. genérico).
- **El campo `estado` de la fila nunca guarda `'sin_evaluar'`** (a pesar de que `SPEC.md` sección 7.2 lo lista como valor posible): cada fila de `auditorias_perfil` representa una evaluación ya hecha, así que ese estado solo tiene sentido conceptualmente antes de que exista ninguna fila — el frontend lo infiere por ausencia de historial, no hace falta persistirlo.

**Pendiente / próximos pasos:**
- Roadmap `SPEC.md` sección 12, paso 5: **generador de contenido** — reutiliza `AnthropicCliente.generarJson(...)`, pero suma la biblioteca de ejemplos (few-shot) y el loop de autocrítica (`SPEC.md` sección 8.1). Es el siguiente paso, ya en curso en esta misma sesión extendida.
- Sigue pendiente cargar la primera tanda de ejemplos curados (`SPEC.md` sección 8.3) antes de poder probar el generador en serio — se va a documentar acá cuándo se cargue y de dónde salen.
- Verificación end-to-end real contra la API de Anthropic (auditor, y lo que sigue) sigue pendiente de que el usuario provea `ANTHROPIC_API_KEY` — todo lo demás del flujo (prompts, persistencia, manejo de errores) ya está probado.
- Backend y frontend quedaron detenidos al cierre de esta sesión; Postgres sigue corriendo en Docker local con un perfil de prueba cargado (bloque 1 del onboarding) para poder seguir probando los próximos módulos sin tener que rehacerlo.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [18/08/2026] — Generador de contenido (paso 5 del roadmap)

**Hecho:**
- Roadmap `SPEC.md` sección 12, paso 5, completo: **generador de contenido** — el módulo con más partes móviles hasta ahora (biblioteca few-shot + loop de autocrítica).
- **Backend (`com.proyecto.contenido`):**
  - Migración `V6__crear_tablas_contenido.sql` (`ejemplos_contenido`, `posteos_generados`, `SPEC.md` sección 8.2).
  - `CatalogoFormatos`: los 9 formatos de `SPEC.md` sección 8.4 con etiqueta, descripción y flag `visual` (meme/infografía/cita_visual necesitan guía visual además del copy).
  - `SelectorEjemplos` (package-private): filtro de segundo nivel de la biblioteca — dentro de los ejemplos ya filtrados por formato, prioriza los que tengan más palabras en común entre `pilar_contenido` y el tema pedido. Sin embeddings ni llamadas extra a ninguna API: con conjuntos chicos (5-10 ejemplos por formato) alcanza con esto, y es determinístico y gratis.
  - `ContenidoServicio`: arma un prompt independiente por cada formato tildado (ejemplos relevantes + perfil de marca personal completo), genera el borrador, lo pasa por una segunda llamada de autocrítica contra una rúbrica de 5 puntos (`SPEC.md` sección 8.1), y si falla algo **regenera una sola vez** (no es un loop indefinido) antes de persistir. `paso_autocritica` guarda si aprobó en el primer intento o necesitó la regeneración. Marcar un posteo como "usado" dispara el feedback loop: se guarda como `EjemploContenido` nuevo con `origen='aprobado_por_usuario'`.
  - `ContenidoControlador`: `GET /api/contenido/formatos`, `POST /api/contenido/generar`, `GET /api/contenido/historial`, `PATCH /api/contenido/{id}/estado`.
  - Se extrajo `ResumenPerfilTexto` (en `com.proyecto.onboarding`) del código que antes vivía duplicado dentro de `AuditorServicio` — ahora lo comparten auditor y generador de contenido, y `AuditorServicio` se refactorizó para usarlo (sin cambiar su comportamiento).
  - `ManejadorExcepciones` ampliado con `IllegalArgumentException` (400 — formato de contenido desconocido) y `PosteoNoEncontradoExcepcion` (404).
  - Tests: `SelectorEjemplosTest` (4 casos, incluida una regresión: `Set.of(array)` con palabras repetidas en el tema tiraba `IllegalArgumentException` por elementos duplicados — se detectó al escribir el test y se corrigió antes de que llegara a producción, ver "decisiones técnicas") y `ContenidoServicioTest` (6 casos con Mockito: aprobación en el primer intento no regenera, rechazo regenera exactamente una vez y el contenido final es el de la segunda versión, formato inválido no gasta ninguna llamada a Claude, marcar "usado" crea el ejemplo nuevo con los datos correctos, marcar "descartado" no toca la biblioteca, id inexistente lanza `PosteoNoEncontradoExcepcion`).
  - **Semilla de ejemplos** (`V7__seed_ejemplos_contenido.sql`): 2 ejemplos curados a mano por formato (18 en total), siguiendo los principios de `RESEARCH.md` sección 2 (nativo, sin links, cierre con pregunta). `SPEC.md` sección 8.3 pide 5-10 por formato — se documenta acá como pendiente real de curaduría, no se completó por tiempo, pero alcanza para probar el generador de punta a punta.
  - **Verificado end-to-end contra Postgres real:** Flyway migra V6 y V7 sin errores (18 ejemplos, 2 por formato, confirmados por query directa); `GET /formatos` devuelve los 9 formatos; `POST /generar` con perfil existente pero sin `ANTHROPIC_API_KEY` → 503 limpio; formato inexistente → 400 **antes** de tocar Claude (validación de todos los formatos pedidos al principio de `generar()`, no uno por uno); historial vacío hasta que algo se genere de verdad.
- **Frontend:**
  - Se movió `components/onboarding/CamposFormulario.tsx` → `components/CamposFormulario.tsx`: dejó de ser específico del onboarding en cuanto el generador de contenido necesitó las mismas primitivas (`CampoCheckboxGroup` para los formatos, `CampoTextoLargo` para el tema) — moverlo evitó duplicar el código en vez de crear una segunda copia con el mismo contenido.
  - `lib/tipos.ts`: `FormatoInfo`, `GenerarContenidoSolicitud`, `PosteoGenerado`.
  - `app/api/contenido/generar/route.ts` y `app/api/contenido/[id]/estado/route.ts`: proxies necesarios (ambos disparados por client components sin acceso al JWT).
  - `components/contenido/FormularioGeneracion.tsx`: tema + checkboxes de formato, muestra los resultados de la corrida actual.
  - `components/contenido/TarjetaPosteo.tsx`: tarjeta de resultado (copy + guía visual si aplica + aviso si necesitó regenerarse) con botones "me gustó/lo usé" y "descartar" — se reusa tanto para los resultados frescos como para el historial completo.
  - `app/contenido/page.tsx`: formatos e historial server-side, mismo patrón que el resto de los módulos.
  - **Verificado end-to-end:** `tsc`, `eslint`, `next build` limpios; con curl contra el frontend real: `/contenido` carga con los 9 checkboxes de formato visibles y el historial vacío, `POST` vía proxy devuelve el mismo 503 limpio que el backend.

**Decisiones técnicas tomadas:**
- **Matching de ejemplos por conteo de palabras en común, no por embeddings:** agregar una llamada extra a una API de embeddings (o correr un modelo local) para un problema de "elegí 4 ejemplos de una lista de 10" es sobre-ingeniería para el volumen de datos de este proyecto — la heurística de palabras en común entre `pilar_contenido` y el tema es determinística, gratis, y fácil de testear.
- **`paso_autocritica` registra si aprobó en el PRIMER intento, no si el contenido final "está bien":** el pipeline siempre corre la autocrítica una vez; si falla, se regenera una sola vez y ESO es lo que se muestra, sin una segunda autocrítica (evita duplicar el costo de la revisión). El campo es telemetría de "qué tan seguido el prompt de sistema acierta a la primera" — no un veredicto de calidad ya que la segunda versión nunca se vuelve a evaluar contra la rúbrica.
- **El `pilar_contenido` del ejemplo nuevo (feedback loop) usa el `tema` original, no un pilar del onboarding:** `posteos_generados` no guarda a qué pilar de contenido correspondía la generación, así que no hay otro dato disponible — usar el tema como aproximación sigue siendo una señal de matching razonable para `SelectorEjemplos` a futuro (temas similares en texto tienden a ser del mismo pilar en la práctica).
- **`GET /api/contenido/formatos` expuesto desde el backend** en vez de hardcodear el catálogo en el frontend (como sí se hizo, por necesidad, en el bloque 5 del onboarding antes de que `CatalogoFormatos` existiera en el backend): evita que los dos catálogos diverjan con el tiempo. El bloque 5 del onboarding se deja como está por ahora (no se tocó en esta sesión) — es una inconsistencia menor documentada acá para una limpieza futura, no bloquea nada.
- **Bug real encontrado y corregido antes de llegar a producción:** la primera versión de `SelectorEjemplos.extraerPalabras` usaba `Set.of(array)`, que lanza `IllegalArgumentException` ante elementos duplicados — un tema con una palabra repetida (ej. "Java Java") hubiese roto la generación completa. Se detectó escribiendo el test `temaConPalabrasRepetidasNoRompe` y se corrigió a `Arrays.stream(...).collect(Collectors.toSet())` antes de correr nada contra Postgres.

**Pendiente / próximos pasos:**
- Roadmap `SPEC.md` sección 12, paso 6: **módulo de networking** (tracker de contactos vía `Connections.csv`) — no depende de ninguna API externa, solo de que el usuario suba el archivo. Paso siguiente en curso en esta misma sesión extendida.
- Completar la biblioteca de ejemplos hasta 5-10 por formato (hoy hay 2) — trabajo de curaduría, no de código.
- Sigue pendiente `ANTHROPIC_API_KEY` real para probar el generador (y el auditor) de punta a punta con Claude de verdad.
- Inconsistencia menor documentada arriba: el catálogo de formatos del bloque 5 del onboarding sigue hardcodeado en el frontend en vez de consumir `GET /api/contenido/formatos` — no es incorrecto (los valores coinciden), pero podría divergir si se edita uno de los dos catálogos sin acordarse del otro.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [18/08/2026] — Módulo de networking (paso 6 del roadmap)

**Hecho:**
- Roadmap `SPEC.md` sección 12, paso 6, completo: **tracker de networking** vía `Connections.csv` de LinkedIn.
- **Backend (`com.proyecto.networking`):**
  - Se agregó `commons-csv` al `pom.xml` (`SPEC.md` sección 3, capa "Datos de contactos").
  - Migración `V8__crear_tablas_networking.sql`: `contactos_networking` + `interacciones_networking`, con un índice único parcial sobre `url_linkedin` (`where url_linkedin is not null`) — es la clave real del upsert al reimportar el CSV.
  - `ImportadorConnectionsCsv` (package-private): salta el preámbulo de "Notes:" que trae el export real de LinkedIn buscando la primera línea que empieza con "First Name", parsea con Apache Commons CSV, y tolera fechas en más de un formato (o las deja en `null` si no reconoce ninguno, en vez de romper la importación completa por una fila rara).
  - `CalculadoraScoreAlineacion` (package-private, lógica pura sin acceso a datos): implementa el score de `SPEC.md` sección 10.3 (+40 empresa vs. `industriasInteres`, +30 posición vs. `rolBuscado` o palabras de reclutamiento, +20 tipo de contacto de alto valor, +10 interacción previa o conexión reciente ≤6 meses) y sugiere `nivelPrioridad` inicial (umbrales propios: ≥60 alta, ≥30 media, resto baja — no estaban especificados en `SPEC.md`, se documentan acá).
  - `NetworkingServicio`: `importarCsv` hace upsert por `urlLinkedin` — en un contacto nuevo calcula el score inicial y sugiere prioridad; en uno existente **solo** actualiza los campos que trae el CSV (nombre, apellido, empresa, posición, y `primeraConexion` solo si todavía estaba vacía) y nunca toca notas/tags/prioridad/estado de la relación que el usuario ya haya cargado a mano (`SPEC.md` sección 10.1). `agregarInteraccion` actualiza `ultimaInteraccion` y recalcula el score (ya que "hubo interacción previa" es parte de la fórmula). `generarMensajeReconexion` y `generarGuiaBusqueda` reusan `AnthropicCliente.generarJson` y `ResumenPerfilTexto`, mismo patrón que auditor y contenido.
  - `NetworkingControlador`: `POST /contactos/importar` (multipart), `GET/PATCH /contactos/{id}`, `GET/POST /contactos/{id}/interacciones`, `POST /contactos/{id}/mensaje-reconexion`, `POST /guia-busqueda`.
  - `ManejadorExcepciones` ampliado con `ContactoNoEncontradoExcepcion` (404).
  - Multipart: se subió `max-file-size`/`max-request-size` a 10MB en `application.yml` (el default de Spring Boot, 1MB, se queda corto para una cuenta con muchos contactos).
  - Tests: `ImportadorConnectionsCsvTest` (4 casos: preámbulo saltado, fila sin nombre ignorada, fecha no reconocida → `null` sin romper, CSV sin encabezado → lista vacía), `CalculadoraScoreAlineacionTest` (8 casos, uno por regla de la fórmula + los umbrales de prioridad), `NetworkingServicioTest` (4 casos con Mockito: alta nueva calcula score, reimportar no pisa notas/prioridad/tags/fecha ya cargados a mano, `actualizar` con campos `null` en el body no toca el resto, agregar interacción recalcula el score). Dos bugs de **test** (no de código) se encontraron y corrigieron corriendo la suite: una expectativa de score mal calculada a mano, y una entidad de prueba sin `id` seteado que rompía el stubbing estricto de Mockito.
  - **Verificado end-to-end contra Postgres real** con un CSV realista (preámbulo de notas + 3 contactos): alta de los 3 con scores correctos (30, 30, 0 — verificados a mano contra la fórmula), reimportar el mismo archivo da `0 nuevos / 3 actualizados` sin duplicar (gracias al índice único), notas/prioridad/tags cargados a mano sobreviven a una nueva importación, agregar una interacción sube el score de 30 a 40 y setea `ultimaInteraccion`, y los dos endpoints que necesitan Claude fallan limpio con 503 (mismo patrón ya establecido).
- **Frontend:**
  - `lib/tipos.ts`: `ContactoNetworking`, `ActualizarContactoDatos`, `InteraccionNetworking`, `ResumenImportacion`.
  - Proxies: `POST /api/networking/importar` (el único que reenvía `multipart/form-data` — lee el `FormData` entrante con `request.formData()` y arma uno nuevo para reenviarlo, porque el body crudo con el boundary ya se consume al leerlo), `PATCH /api/networking/contactos/[id]`, `POST .../interacciones`, `POST .../mensaje-reconexion`, `POST /api/networking/guia-busqueda`.
  - `components/networking/FormularioImportarCsv.tsx`, `TablaContactos.tsx`, `FormularioGuiaBusqueda.tsx`, `FichaContacto.tsx` (edición de gestión + agregar interacción + generar mensaje, todo en un componente para no fragmentar de más una ficha que ya comparte estado).
  - `app/networking/page.tsx` (listado) y `app/networking/[id]/page.tsx` (ficha) — mismo patrón server-side del resto de los módulos.
  - **Verificado end-to-end:** `tsc`, `eslint`, `next build` limpios; con curl contra el frontend real: listado con los 3 contactos importados, ficha individual con las secciones esperadas, y los 3 proxies de mutación (`PATCH`, agregar interacción, mensaje de reconexión — este último con su 503 esperado) probados con rutas dinámicas anidadas (`/api/networking/contactos/[id]/...`).

**Decisiones técnicas tomadas:**
- **Umbrales de `nivelPrioridad` (≥60 alta, ≥30 media, <30 baja):** `SPEC.md` sección 10.3 da la fórmula del score pero no dice qué rango corresponde a cada nivel de prioridad — se definieron acá y se documentan porque son una decisión de producto, no solo técnica.
- **El score se recalcula en cada `actualizar()` y en cada `agregarInteraccion()`, no solo al importar:** tiene sentido porque dos de las cuatro señales de la fórmula (`tipoContacto` e interacción previa) son datos que el usuario carga después del alta inicial — dejar el score congelado en el valor de importación lo volvería obsoleto rápido.
- **`nivelPrioridad` nunca se recalcula automáticamente después del alta**, a diferencia del score: es la única señal 100% editable a mano desde el primer momento, y recalcularla en cada actualización pisaría cualquier ajuste manual del usuario.
- **Reimportar el CSV siempre reporta "actualizado" aunque no haya cambiado nada:** no se comparó campo a campo antes de guardar — es una simplificación consciente (el dato es igual de correcto, solo el contador de "actualizados" es menos preciso de lo que podría ser); no se consideró que valga la pena la complejidad extra para un contador informativo.

**Pendiente / próximos pasos:**
- Roadmap `SPEC.md` sección 12, paso 7 (último): **dashboard de ofertas + tracker de candidaturas** — el más grande, con integración de múltiples APIs externas (Get on Board, Torre.ai, Adzuna, Jooble, feeds remotos, JSearch), caché, `WebClient` en paralelo, y análisis de ofertas por IA. Requiere decidir con el usuario qué API keys de las listadas en `SPEC.md` sección 13 están disponibles antes de integrar cada fuente real.
- Sigue pendiente `ANTHROPIC_API_KEY` real para probar de punta a punta los endpoints de Claude de auditor, contenido y networking.
- Backend y frontend quedaron detenidos al cierre de la sesión; se limpiaron los contactos/interacciones de prueba de Postgres local. El perfil de onboarding de prueba (bloque 1) sigue cargado para las próximas sesiones.

**Bloqueos o dudas (si aplica):**
- Antes de arrancar el módulo de ofertas hace falta que el usuario indique qué API keys de la sección 13 de `SPEC.md` (Get on Board, Torre.ai, Adzuna, Jooble, JSearch) tiene disponibles — se puede avanzar con la estructura y el modelo de datos sin ellas, pero la integración real de cada fuente no se puede verificar sin al menos una key real, igual que pasó con `ANTHROPIC_API_KEY` en esta sesión.

---

## [18/08/2026] — Dashboard de ofertas + tracker de candidaturas (cierre del roadmap)

**Hecho:**
- Roadmap `SPEC.md` sección 12, paso 7 (el último), completo: **dashboard de ofertas + tracker de candidaturas**. Con esto, los 7 pasos del roadmap original quedan implementados de punta a punta en esta misma sesión extendida (setup → onboarding → teoría → auditor → contenido → networking → ofertas).
- **Backend — modelo de datos (`com.proyecto.ofertas`):** migración `V9__crear_tablas_ofertas.sql` (`keywords_busqueda`, `keywords_rendimiento`, `ofertas_cache`, `candidaturas`, `candidaturas_eventos`, `SPEC.md` secciones 9.2/9.4/9.7), con índice sobre `hash_busqueda` para el caché.
- **Backend — tracker de candidaturas:** `CandidaturaServicio`/`CandidaturaControlador` — CRUD completo + eventos, sin depender de ninguna fuente externa (`SPEC.md` sección 12 ya anticipaba que este pedazo se puede hacer en paralelo). 2 tests.
- **Backend — fuentes externas (`com.proyecto.ofertas.fuentes`):**
  - `FuenteOfertas` (interfaz común, `Mono<List<OfertaExterna>>`) + `OfertaExterna` (DTO común).
  - **Arbeitnow y RemoteOK: implementadas y verificadas contra las APIs reales** (sin key, gratis) — son las únicas dos fuentes de las 6 listadas en `SPEC.md` sección 5 que se pudieron probar de punta a punta en este entorno, porque no necesitan credenciales.
  - Adzuna y Jooble: implementadas con el mapeo de request/response basado en conocimiento general de sus APIs públicas, **sin verificar contra una llamada real** (este entorno no tiene `ADZUNA_APP_ID`/`ADZUNA_APP_KEY`/`JOOBLE_API_KEY`) — documentado explícitamente como advertencia en el Javadoc de cada clase.
  - Get on Board y Torre.ai: **no implementadas** — en vez de adivinar la forma de sus APIs sin ninguna forma de verificarla, quedan con la estructura lista (`estaDisponible()` devuelve `false` siempre, con un log de advertencia si alguna vez se configura la key) hasta una sesión futura con documentación real a la vista.
  - JSearch y USAJOBS/ATS: fuera de alcance de esta sesión — quedan pendientes, son "complementarias"/"casos puntuales" según la propia `SPEC.md` sección 5.
- **Backend — orquestador (`BuscadorOfertasServicio`):** hash determinístico de (keywords activas + región + país) para el caché de 24hs (`HashBusqueda`), fan-out en paralelo con `WebClient`/`Flux.merge` de las fuentes primarias (feeds remotos + Get on Board/Torre — hoy solo los feeds están realmente activos), corte temprano que solo dispara Adzuna/Jooble si no hay 5+ resultados relevantes, scoring heurístico propio (`ScoreCompatibilidadOferta`, ya que `SPEC.md` no da una fórmula exacta como sí hizo para networking) para rankear y decidir ese corte sin gastar una llamada a Claude por cada resultado de búsqueda.
- **Backend — análisis profundo por Claude (`AnalisisOfertaServicio`):** una sola llamada combinada que devuelve score de compatibilidad + mensaje al reclutador (estructura Hook→Conexión→Prueba→Pedido de bajo compromiso, `RESEARCH.md` sección 7) + extracción de contacto (`SPEC.md` sección 9.8), reusando `AnthropicCliente.generarJson` y `ResumenPerfilTexto`. Maneja el análisis de link/texto pegado (sección 9.6): rechaza con 400 cualquier URL de LinkedIn pidiendo el texto pegado en su lugar (principio rector), y hace un fetch puntual real para el resto de las plataformas.
- **Backend — keywords automáticas (`KeywordServicio`):** genera el set inicial vía Claude a partir de `rolBuscado`/`industriasInteres`/`pilaresContenido` (con deduplicación contra las ya activas), registra rendimiento por keyword/fuente en cada búsqueda, y cada 20 búsquedas registradas (disparado desde el propio flujo de búsqueda, sin scheduler propio) desactiva las que nunca trajeron nada relevante y le pide a Claude variantes nuevas inspiradas en las que sí rindieron — cerrando el ciclo completo de `SPEC.md` sección 9.2.
- **Backend — controllers:** `OfertasControlador` (`GET /buscar`, `POST /analizar`, `GET/POST /keywords`), `CandidaturaControlador` (CRUD + eventos). `ManejadorExcepciones` ampliado con `CandidaturaNoEncontradaExcepcion`.
- **Bug real encontrado y corregido con la prueba contra internet real:** el límite default de `WebClient` para bufferear una respuesta en memoria es 256KB — insuficiente para las respuestas reales de Arbeitnow (175 ofertas con descripción completa) y RemoteOK, que tiraban `DataBufferLimitException` silenciosamente absorbida por el `onErrorReturn` de cada cliente (por eso las primeras pruebas devolvían 0 resultados sin ningún error visible). Se subió a 5MB en cada cliente. Se detectó agregando logging temporal de diagnóstico, no hubiese aparecido nunca corriendo solo contra mocks — la ventaja concreta de haber podido probar contra las 2 fuentes reales en esta sesión.
- Tests nuevos: `HashBusquedaTest` (con un bug real encontrado y corregido: las keywords no se normalizaban a minúscula antes de hashear, así que "Java" y "java" daban hashes distintos), `ScoreCompatibilidadOfertaTest`, `FiltroPorKeywordsTest`, `FuentesGateadasPorApiKeyTest` (Adzuna/Jooble/GetOnBoard/Torre se saltean sin red cuando falta la key o el país no está soportado), `KeywordServicioTest`, `AnalisisOfertaServicioTest`, `CandidaturaServicioTest` — 21 tests nuevos, 64/64 en total en todo el backend.
- **Verificado end-to-end contra Postgres + internet real:** Flyway migra V9 sin errores; búsqueda real trae ofertas genuinas de Arbeitnow/RemoteOK con scores calculados; segunda búsqueda idéntica sirve desde caché en ~20ms vs. ~1.7s en frío; filtro por `plataformaOrigen` funciona; candidatura creada a partir de un resultado real, con eventos y cambio de estado; `POST /analizar` rechaza links de LinkedIn con 400 y falla limpio con 503 en texto pegado (sin `ANTHROPIC_API_KEY`).
- **Frontend:** tipos nuevos en `lib/tipos.ts`; proxies para las mutaciones client-side (`keywords/generar`, `analizar`, crear/actualizar candidatura, agregar evento); `PanelKeywords`, `TarjetaOferta`, `FormularioAnalisis`, `TableroCandidaturas` (kanban simple agrupado por estado), `FichaCandidatura`; `app/ofertas/page.tsx` con filtro por región/país/plataforma vía formulario GET (sin JS, navegación normal) y el aviso de cobertura parcial de `SPEC.md` sección 9.3 cuando se filtra por una sola plataforma; `app/ofertas/candidaturas/` (listado y ficha). **Verificado end-to-end con curl contra el frontend real corriendo**, incluida una búsqueda real de 96 resultados servida de punta a punta a través de todo el stack (Next.js → backend → WebClient → Arbeitnow/RemoteOK → Postgres → SSR).

**Decisiones técnicas tomadas:**
- **Score de compatibilidad de oferta (`ScoreCompatibilidadOferta`) es heurístico propio, no Claude:** a diferencia del score de networking (`SPEC.md` sección 10.3, con fórmula dada), acá no hay fórmula en el spec, y se necesita evaluar potencialmente decenas de resultados por búsqueda para decidir el corte temprano de la sección 9.4 — usar Claude por resultado sería lento y caro. El análisis profundo con Claude (score + mensaje + contacto) se reserva para cuando el usuario elige una oferta puntual, tal como pide la sección 9.8.
- **No se inventó la forma de las APIs de Get on Board y Torre.ai:** se prefirió dejarlas explícitamente sin implementar (con la estructura lista) antes que mapear campos adivinados que podrían fallar en silencio o traer datos incorrectos sin que nadie lo note. Documentado como pendiente real, no como límite de diseño.
- **`fuentesPrimarias()`/`fuentesSecundarias()` clasifican por nombre fijo (`FUENTES_PRIMARIAS`), no por una propiedad de la fuente:** con solo 6 fuentes conocidas de antemano, una lista fija es más simple y más fácil de auditar que agregar un campo extra a la interfaz `FuenteOfertas` para algo que no va a cambiar seguido.
- **El caché borra todo lo viejo del mismo hash antes de guardar lo fresco** (`deleteAllByHashBusqueda`), en vez de hacer un upsert incremental por oferta — más simple, y en la práctica una búsqueda vieja que ya expiró no tiene valor de mantener parcialmente.
- **RemoteOK exige un `User-Agent` real o devuelve 403** — se identifica el proyecto en el header en vez de simular un navegador, y se cumple su pedido de ToS de "linkear de vuelta" simplemente exponiendo la URL real de cada oferta tal cual la devuelve la API.
- **`WebClientCustomizer` no existe en esta versión de Spring Boot** (a pesar de que el conocimiento general lo sugiere como la forma estándar de configurar todos los `WebClient` de una app) — se resolvió configurando `maxInMemorySize` directamente en cada cliente en vez de perder tiempo buscando el nombre exacto de la clase correcta.

**Pendiente / próximos pasos (fin del roadmap original — de acá en más es afinar, no construir desde cero):**
- Completar la integración real de Get on Board y Torre.ai cuando haya credenciales y documentación a la vista.
- Verificar (y corregir si hace falta) el mapeo real de Adzuna y Jooble contra una respuesta real — hoy son "mejor esfuerzo" no verificado.
- Sumar JSearch (para el filtro real de "solo LinkedIn", `SPEC.md` sección 6.9) y USAJOBS/ATS si en algún momento se vuelven prioritarios.
- `ANTHROPIC_API_KEY` real sigue siendo el bloqueo transversal para probar de punta a punta: auditor, generador de contenido, mensajes de reconexión de networking, y ahora también keywords automáticas + análisis de ofertas.
- Completar la biblioteca de ejemplos del generador de contenido hasta 5-10 por formato (sigue en 2).
- Curar contenido teórico real para `busqueda_estrategica` y `bienestar_en_la_busqueda`.
- Imagen de referencia del indicador de progreso del onboarding, todavía no llegó.
- Revisar la inconsistencia menor ya documentada: el catálogo de formatos del onboarding sigue hardcodeado en el frontend en vez de consumir el endpoint del backend.
- Backend y frontend quedaron detenidos al cierre de la sesión; se limpiaron todos los datos de prueba de ofertas/candidaturas/keywords de Postgres local. El perfil de onboarding de prueba (bloque 1) sigue cargado.
- Nunca se hizo ningún commit de git en toda la sesión — el working tree tiene todo el trabajo sin commitear, a la espera de que el usuario lo revise.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo — ver la lista de pendientes de arriba, que son todos de afinamiento (credenciales reales, curaduría de contenido) y no bloquean que el sistema completo funcione de punta a punta como está.

---

## [19/08/2026] — DEPLOY.md + Dockerfile del backend

**Hecho:**
- `backend/Dockerfile`: build multi-stage (Maven con JDK 21 para compilar, JRE 21 alpine para correr) — sin él, un `DEPLOY.md` que hablara de "desplegar con Docker" hubiese sido teórico. **Se probó de verdad**: `docker build` exitoso, `docker run` conectado a un Postgres real (misma red que `backend/docker-compose.yml`) migró el schema con Flyway y el login devolvió un JWT válido antes de documentar nada.
- `DEPLOY.md` (raíz del repo): instrucciones de deploy local (backend + frontend, con los comandos ya verificados en sesiones anteriores) y de producción, con una combinación recomendada de hosting (Neon + Railway + Vercel) ya que `SPEC.md` sección 3 deja esa elección abierta explícitamente. Incluye la tabla completa de variables de entorno (backend y frontend), un checklist post-deploy, y troubleshooting de los problemas reales que ya aparecieron en esta sesión (el `DataBufferLimitException` de `WebClient` del módulo de ofertas).
- `CLAUDE.md` actualizado con la referencia a `DEPLOY.md` en la estructura del repo.

**Decisiones técnicas tomadas:**
- **Neon + Railway + Vercel como combinación recomendada, no como decisión cerrada:** `SPEC.md` deja el hosting abierto a propósito ("a definir en la primera sesión de desarrollo"), así que `DEPLOY.md` documenta esta combinación como sugerencia con alternativas explícitas (Render, Fly.io para el backend; Railway o Render para Postgres), no como algo ya elegido en nombre del usuario.
- **Dockerfile en vez de depender de la detección automática de Railway/Render (Nixpacks):** un Dockerfile explícito es portable entre las tres plataformas de hosting de backend mencionadas en `SPEC.md`, y evita sorpresas de una detección automática que podría no reconocer bien un proyecto Maven multi-módulo si el proyecto crece.

**Pendiente / próximos pasos:**
- Sigue todo lo de la entrada anterior (API keys reales, curaduría de contenido, etc.) — esta sesión fue puntual, solo agregó la documentación y el Dockerfile de deploy, no tocó ningún módulo de negocio.
- El deploy real a Neon/Railway/Vercel no se ejecutó (no hay credenciales de esos servicios en este entorno ni se pidió hacerlo) — `DEPLOY.md` queda listo para cuando el usuario decida hacerlo.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [19/08/2026] — Multi-usuario + dashboard real (CAMBIOS.md)

**Hecho:**
- Los dos ítems de `CAMBIOS.md` pendientes al empezar la sesión, ambos completados y movidos a "Completados" en ese mismo archivo.
- **Multi-usuario (backend):**
  - Migración `V10__agregar_multiusuario.sql`: agrega `usuario_id` (FK a `usuarios`, `on delete cascade`) a `perfil_marca_personal` (único por usuario, antes único por tabla entera), `auditorias_perfil`, `posteos_generados`, `contactos_networking`, `keywords_busqueda` y `candidaturas`; nullable en `ejemplos_contenido` (`NULL` = biblioteca semilla compartida entre todos los usuarios, no NULL = ejemplo personal aprobado por ese usuario — ver `ContenidoServicio.guardarComoEjemploAprobado`). `conceptos_teoricos`, `bibliografia` y `ofertas_cache` quedan sin `usuario_id` a propósito: son datos globales, no personales. El índice único de `contactos_networking.url_linkedin` (antes global) pasa a ser único por `(usuario_id, url_linkedin)` — dos usuarios pueden tener a la misma persona en su red sin chocar. Backfill a "el usuario más antiguo" para no romper los datos de desarrollo ya cargados en sesiones anteriores; verificado migrando de verdad contra el Postgres local con el usuario admin y su perfil ya existentes.
  - `com.proyecto.auth.ContextoUsuarioActual` (nuevo): único punto donde el resto de los módulos resuelve "de quién son estos datos" — lee el email del `SecurityContextHolder` (ya autenticado por `JwtFiltroAutenticacion`) y lo traduce a `usuario_id` contra `UsuarioRepository`. Se optó por resolverlo con una consulta extra en vez de embeber el id en el JWT, para no tocar `JwtServicio`/`JwtFiltroAutenticacion` — el costo es despreciable para el tráfico de esta app.
  - `POST /api/auth/registro`: alta pública sin invitación (decisión de producto no cubierta en `SPEC.md`, documentada ahí — el registro abierto es razonable porque no hay datos compartidos entre cuentas que proteger), devuelve JWT de auto-login igual que `/login`. `EmailYaRegistradoExcepcion` → 409. `BootstrapUsuarioAdmin` se mantiene como conveniencia opcional de arranque (crea un admin si la tabla está vacía), ya no es el único punto de alta.
  - Cada servicio de negocio (`PerfilMarcaPersonalServicio`, `AuditorServicio`, `ContenidoServicio`, `NetworkingServicio`, `CandidaturaServicio`, `KeywordServicio`, `BuscadorOfertasServicio`) se reescribió para filtrar/asignar `usuario_id` a partir de `ContextoUsuarioActual`, y todo lookup por id (`findById`) que antes no verificaba dueño pasó a `findByIdAndUsuarioId` (o un chequeo previo equivalente) para cerrar IDOR — un usuario ya no puede leer ni modificar auditorías, posteos, contactos, candidaturas o interacciones/eventos de otro usuario aunque adivine el UUID. `PerfilMarcaPersonalServicio` quedó como el único punto real de resolución del perfil; como todos los demás módulos lo consultan a través de él (nunca a la tabla directo), heredan el scope por usuario sin tener que resolverlo cada uno.
  - Caso particular: el contador de "cada 20 búsquedas" de `KeywordServicio` (que dispara la desactivación de keywords de bajo rendimiento y la generación de variantes, `SPEC.md` sección 9.2) era un `count()` global — con multi-usuario eso mezclaría la actividad de todos los usuarios y dispararía la reevaluación de las keywords de un usuario por la actividad de otro. Se agregó `KeywordRendimientoRepository.countByKeyword_UsuarioId` y los métodos package-private de `KeywordServicio` pasaron a recibir `usuarioId` explícito (en vez de resolverlo ellos mismos) porque `BuscadorOfertasServicio` ya lo tiene resuelto una sola vez por búsqueda.
  - `SeguridadConfig` permite `/api/auth/registro` sin auth. `ManejadorExcepciones` ampliado con `EmailYaRegistradoExcepcion` → 409.
  - Tests nuevos: `AuthControladorTest` (registro con email nuevo vs. ya usado), `ContextoUsuarioActualTest` (resolución correcta y el caso sin autenticación). Los tests existentes de cada servicio tocado se actualizaron para mockear `ContextoUsuarioActual` y las nuevas firmas de repositorio — 68/68 tests en todo el backend (64 previos + 4 nuevos), sin regresiones.
  - **Verificado end-to-end contra Postgres real** (no solo con mocks): se levantó el backend contra la base de datos de desarrollo que ya tenía un usuario admin y su perfil cargados de sesiones anteriores — Flyway migró V10 sin errores y el backfill le asignó correctamente el `usuario_id` del admin a su perfil existente. Se registró un usuario nuevo por la API real: quedó logueado automáticamente, su perfil dio 404 (no ve el del admin), y las listas de contactos/candidaturas/keywords/posteos/auditorías le devolvieron vacío en vez de los datos de otro usuario.
- **Multi-usuario (frontend):** página `/registro` (mismo patrón visual que `/login`, con validación de contraseña ≥8 caracteres y confirmación) y su proxy `app/api/auth/registro/route.ts` (mismo manejo de cookie httpOnly que el login, con auto-login). `src/proxy.ts` ampliado para tratar `/registro` como ruta pública igual que `/login`. Link cruzado entre `/login` y `/registro`.
- **UI más clara (CAMBIOS.md, segundo ítem):** para entender qué estaba realmente "roto" (más allá de la sensación general), se instaló Playwright temporalmente (`npm install --no-save`, sin tocar `package.json`) y se levantó el stack completo contra un browser headless real para sacar screenshots de cada página en desktop y mobile, en vez de adivinar. Dos problemas concretos aparecieron:
  1. **`app/page.tsx` (home) seguía siendo el placeholder literal de la primera sesión** ("Sesión iniciada... los módulos se van a ir agregando acá — ver PROGRESO.md") a pesar de que los 7 módulos del roadmap ya estaban completos hace varias sesiones — nunca se había reemplazado. Es la primera pantalla que ve cualquier usuario después de loguearse, así que daba la impresión de que el sistema no tenía nada implementado.
  2. **`BarraNavegacion` no tenía versión mobile**: con 7 links, en una pantalla angosta el texto se cortaba (p. ej. "Auditor de perfil" quedaba en "Auditor de") y quedaba pegado directo contra "Cerrar sesión" sin ningún wrap ni menú — varios módulos quedaban directamente inalcanzables desde el celular.
  - Se reemplazó `app/page.tsx` por un dashboard real: saludo + objetivo principal del perfil (si existe), indicador de progreso del onboarding reutilizando `<IndicadorProgreso>` con link a "Empezar"/"Continuar"/"Revisar" según el estado, y una grilla de cards por módulo (Teoría, Auditor, Contenido, Ofertas, Candidaturas, Networking) con su descripción y un dato en vivo cuando aplica (cantidad de auditorías, posteos, candidaturas, contactos) — cada fetch al backend es independiente y tolera fallar sin tirar abajo el resto de la página.
  - Se reescribió `BarraNavegacion`: en `md:` y superior queda igual que antes (barra horizontal) pero ahora resalta el link de la sección activa (`usePathname`); por debajo de `md:` colapsa a un botón de menú hamburguesa que despliega los mismos links en columna, con "Cerrar sesión" incluido — ya no hay ningún link inalcanzable en mobile.
  - **Verificado con Playwright real** (no solo `tsc`/`eslint`/`build`, aunque los tres también corrieron limpios): screenshots de las 8 rutas principales en desktop y de home/onboarding en mobile (390px), antes y después del cambio, sin ningún error de consola en ninguna. El fix del home y de la navegación mobile se confirmó visualmente comparando el screenshot "antes" (texto cortado, home vacío) contra el "después" (nav con menú funcional, dashboard con datos reales).
  - Se encontró y arregló de paso un `frontend/.env.local` con `BACKEND_API_URL` apuntando a un puerto (8090) donde no corría nada — no es un bug de código (es un archivo gitignored, estado local de esta máquina, no del repo), pero explica por qué el login a través del proxy fallaba con un confuso "Email o contraseña incorrectos" incluso con credenciales válidas, cuando el problema real era que el backend estaba inalcanzable. Se corrigió a 8080 para poder auditar el resto de la UI; documentado acá por si vuelve a aparecer.
- Se instaló Docker (colima) para poder levantar Postgres y probar la migración V10 contra datos reales — quedó corriendo al cierre de la sesión (no se hizo `docker compose down` porque colima dejó de responder al final; no es bloqueante, es estado local de esta máquina).

**Decisiones técnicas tomadas:**
- **Registro abierto, sin invitación ni aprobación manual:** `CAMBIOS.md` solo pide "que puedan registrarse usuarios" sin especificar la política — se optó por la opción más simple porque no hay ningún dato compartido entre cuentas que un alta abierta pueda comprometer (a diferencia de, por ejemplo, un panel administrativo). Si en algún momento se necesita restringir el registro (invitación, dominio de email permitido, etc.), es un cambio acotado a `AuthControlador`.
- **`ejemplos_contenido.usuario_id` nullable en vez de duplicar la biblioteca semilla por usuario:** los 18 ejemplos curados a mano (`V7__seed_ejemplos_contenido.sql`) son contenido de referencia general, no datos de un usuario — tratarlos como "globales" (usuario_id null) evita tener que copiarlos para cada cuenta nueva y mantiene la calidad del few-shot desde el primer uso, mientras que los ejemplos que cada usuario aprueba de su propio contenido generado sí quedan privados.
- **`ofertas_cache` sigue sin `usuario_id`:** es caché de datos externos (ofertas reales de Arbeitnow/RemoteOK/etc.), no información del usuario — compartirlo entre cuentas con las mismas keywords activas ahorra llamadas a las fuentes externas sin ningún costo de privacidad. La clave de cacheo (`hash_busqueda`, sección 9.4) ya se calcula a partir de las keywords + región + país, así que dos usuarios con perfiles distintos que buscan lo mismo comparten caché naturalmente.
- **`ContextoUsuarioActual` resuelve por consulta a `usuarios`, no por claim embebido en el JWT:** más simple (no toca `JwtServicio` ni el filtro), y una consulta extra por request es insignificante para el volumen de esta app. Si el tráfico creciera mucho, embeber el id en el JWT sería la optimización obvia.
- **Se instaló Playwright temporalmente para auditar la UI en vez de solo leer el código:** la primera sesión que tocó el frontend (43d9bd2) nunca verificó cómo se veía realmente en un browser, solo `tsc`/`eslint`/`build`. Para un pedido específicamente sobre claridad visual, inspeccionar el HTML/CSS a ojo sin renderizarlo hubiese sido adivinar — los dos bugs reales que aparecieron (home placeholder, nav mobile rota) no eran visibles solo leyendo el JSX sin correrlo.

**Pendiente / próximos pasos:**
- El resto de las páginas (perfil, contenido, ofertas, networking, candidaturas) se revisaron visualmente y están funcionalmente correctas pero siguen siendo minimalistas (sin color de marca, sin iconografía) — no se tocaron porque el pedido era sobre claridad/usabilidad, no sobre rediseño visual; si el usuario quiere una pasada de identidad visual más fuerte, es un pedido aparte.
- Sigue pendiente todo lo ya documentado en sesiones anteriores (API keys reales de fuentes de ofertas, curaduría de contenido y de las categorías teóricas sin cargar, hosting real de producción).
- El `.env.local` del frontend quedó corregido a `BACKEND_API_URL=http://localhost:8080` — si el usuario corre el backend en otro puerto habitualmente, revisar ese archivo (no versionado).
- Backend y frontend quedaron detenidos al cierre de la sesión; se borraron los usuarios/datos de prueba creados para verificar el flujo (`uiaudit@test.com` y variantes). El usuario admin y su perfil de prueba de sesiones anteriores siguen intactos.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [19/08/2026] — Fix: páginas rotas con sesión inválida/vencida

**Hecho:**
- El usuario reportó "errores de Next en todas las secciones menos en Inicio y Onboarding". La causa: `llamarApi` (lib/api-cliente.ts) lanzaba un `Error` genérico ante cualquier respuesta no-2xx del backend, y **ninguna** de las 8 páginas restantes (teoría, auditor de perfil, contenido, ofertas, candidaturas x2, networking x2) envolvía sus llamadas en `try/catch` — un 401/403 (JWT vencido/inválido, o el usuario del token ya no existe) tiraba abajo la página entera con la pantalla de error de Next.js. Inicio y Onboarding "andaban" solo porque sus `catch` eran demasiado amplios (atrapaban *cualquier* error, incluido un 401/403, y lo trataban silenciosamente como "sin datos") — en realidad tampoco reaccionaban bien, solo lo disimulaban mostrando un dashboard/wizard vacío sin avisar que la sesión se había roto.
- `lib/api-cliente.ts`: `llamarApi` ahora lanza `ErrorSesionInvalida` (una subclase de `Error`, no un cambio de firma) específicamente en 401/403, distinguible del resto de errores HTTP. Nueva función `redirigirSiSesionInvalida(error)`: si el error es `ErrorSesionInvalida` redirige a `/api/auth/sesion-invalida`; si no, relanza el error tal cual (no se ocultan bugs reales del backend, solo se maneja el caso puntual de sesión rota).
- `app/api/auth/sesion-invalida/route.ts` (nuevo): route handler GET que borra la cookie `sesion_token` y redirige a `/login?motivo=sesion_vencida`. Hace falta este paso intermedio porque un Server Component no puede borrar cookies directamente (solo Route Handlers y Server Actions pueden) — sin borrar la cookie, `proxy.ts` la sigue viendo presente y rebota de `/login` de vuelta a `/`, un loop infinito.
- Las 8 páginas que antes no manejaban ningún error ahora envuelven su fetch en `try/catch` y llaman a `redirigirSiSesionInvalida` en el catch. `app/page.tsx` (home) y `app/onboarding/page.tsx` se ajustaron para no seguir tragándose silenciosamente el caso de sesión inválida (siguen tragándose el resto de errores a propósito, ej. el 404 de "perfil no creado").
- `app/login/page.tsx`: aviso ("Tu sesión venció o ya no es válida — iniciá sesión de nuevo") cuando se llega con `?motivo=sesion_vencida`, aislado en un componente `AvisoSesionVencida` + `<Suspense>` porque `useSearchParams` lo exige para no forzar dinámica a toda la página.
- **Verificado**: `tsc`/`eslint`/`next build` limpios (24 rutas, `/login` y `/registro` siguen estáticas). Reproducido el bug real con una cookie con un JWT inválido vía `curl`: antes del fix hubiese sido un 500 sin manejar; con el fix, la cadena de redirects (`/networking` → `/api/auth/sesion-invalida` → `/login?motivo=sesion_vencida`) resuelve en 200 con la cookie ya borrada. Confirmado también con Playwright (screenshot del aviso en `/login`, y las 8 rutas cargando sin ningún error de consola con una sesión válida real).

**Decisiones técnicas tomadas:**
- **`ErrorSesionInvalida` como subclase de `Error`, no un objeto `{status, mensaje}` u otro shape:** mantiene `llamarApi<T>(): Promise<T>` con la misma firma para todo el código existente que no le importa el tipo de error — solo los `catch` que necesitan distinguirlo hacen `instanceof`.
- **Redirigir a una ruta intermedia (`/api/auth/sesion-invalida`) en vez de que cada página borre la cookie:** un Server Component (que es donde vive `redirigirSiSesionInvalida`, llamado desde cada `page.tsx`) no tiene forma de mutar cookies — es una restricción del App Router, no una elección de diseño.
- **Los demás errores (500, etc.) se siguen relanzando sin capturar:** el pedido era arreglar el caso de sesión rota, no ocultar errores reales del backend detrás de una pantalla silenciosa — eso sería peor para debuggear a futuro.

**Pendiente / próximos pasos:**
- Los route handlers de proxy que el frontend llama desde client components (ej. `app/api/networking/importar/route.ts`) todavía no tienen este mismo manejo explícito — si el JWT vence a mitad de una sesión activa, esas mutaciones puntuales van a devolver el 401/403 crudo del backend al fetch del cliente en vez de una redirección prolija. No se tocó en esta sesión porque el reporte del usuario era específicamente sobre las páginas que "se rompían" al navegar, no sobre acciones puntuales — queda como mejora futura si se repite.
- Backend y frontend quedaron corriendo al cierre de esta sesión (el usuario pidió levantar el proyecto en local). Postgres vía Docker/colima también corriendo.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [19/08/2026] — Fix: fondo negro tapando texto negro (modo oscuro del sistema)

**Hecho:**
- El usuario pidió que el negro de la UI quede solo en los botones, porque en algún lado el
  fondo se ponía negro y tapaba letras que también eran negras.
- Causa: `app/globals.css` traía el boilerplate default de `create-next-app`, con un
  `@media (prefers-color-scheme: dark)` que pisaba `--background`/`--foreground` a casi negro
  cuando el sistema operativo (o el navegador) del usuario tiene el modo oscuro activado. Esta
  app no tiene ningún diseño oscuro — todas las páginas asumen fondo claro y usan texto oscuro
  (`text-neutral-900`, etc.) directamente. Para colmo, la regla `body { background; color }` de
  ese archivo no está dentro de ningún `@layer` de Tailwind, así que por las reglas de CSS
  cascade layers le ganaba a las clases `bg-neutral-50`/`bg-white` de cada página aplicadas al
  `<body>` (una regla sin capa le gana a cualquier regla en capa, sin importar especificidad) —
  el fondo del `<body>` se volvía negro en sistemas con modo oscuro, y como varios `<main>` no
  ponen su propio fondo (heredan el del body), el texto oscuro que ya tenían quedaba invisible.
- `app/globals.css`: se saca el bloque de modo oscuro automático y se agrega
  `color-scheme: light` en `:root` para que tampoco los controles nativos del navegador (select,
  checkboxes, date picker) se auto-oscurezcan por el modo oscuro del sistema.
- **Verificado**: `tsc`/`eslint`/`next build` limpios. Reproducido el bug con Playwright emulando
  `colorScheme: "dark"` (`newContext({ colorScheme: "dark" })`) antes y después del cambio —
  antes, el fondo se ponía negro; después, cada página se ve igual sin importar el modo del
  sistema (fondo blanco/gris claro, texto oscuro, negro solo en botones y el link activo de la
  navegación, ambos con texto blanco).

**Decisiones técnicas tomadas:**
- **Se elimina el modo oscuro automático en vez de diseñar una paleta oscura real:** el pedido
  del usuario fue puntualmente "que el negro quede solo en los botones" — diseñar un tema oscuro
  completo y coherente es un trabajo aparte (paleta, contraste, cada componente) que no fue lo
  pedido; la app queda fija en el diseño claro que ya tenía en todas partes, sea cual sea el modo
  del sistema operativo del usuario.

**Pendiente / próximos pasos:**
- Si en algún momento se quiere soportar modo oscuro de verdad, hay que diseñarlo a propósito
  (paleta completa con buen contraste) en vez de dejar que el navegador lo dispare solo — la
  causa raíz de este bug fue exactamente eso: una adaptación automática sin diseño detrás.
- Backend y frontend quedaron corriendo al cierre de esta sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Rediseño de identidad visual "Azul Trayectoria"

**Hecho:**
- Pedido de `CAMBIOS.md`: refactorizar la UI con estética inspirada en LinkedIn (profesional,
  orientada a datos y relaciones profesionales) sin copiar sus componentes literalmente. Se
  presentó primero un plan de diseño como artefacto visual (paleta con swatches reales, tipografía
  renderizada en vivo, mockup de nav+card) para aprobación antes de tocar código — el usuario lo
  aprobó tal cual.
- **Fundación de tokens:**
  - `frontend/src/app/layout.tsx`: se reemplazan las fuentes Geist Sans/Mono del boilerplate por
    tres roles tipográficos vía `next/font/google` — **Libre Franklin** (600–800, `--font-display`)
    para títulos/nombres, **IBM Plex Sans** (400–500, `--font-body`) para cuerpo/formularios,
    **IBM Plex Mono** (500–600, `--font-data`) para cifras (scores, fechas, contadores).
  - `frontend/src/app/globals.css`: paleta de 6 colores + 4 tokens de estado vía `@theme inline`
    (genera las utilidades `bg-primary`, `text-ink`, `border-border`, etc.), `h1/h2/h3` fijados a
    `--font-display` globalmente (una sola regla en vez de repetir la clase en cada componente),
    y una regla `:focus-visible` global para foco visible en todo `a`/`button`/`select` sin tener
    que agregar `focus-visible:ring-*` en cada archivo.
  - `documentacion/DISENO.md` (nuevo): la referencia completa de la paleta, tipografía y
    componentes — el pedido explícito del usuario fue dejar esto documentado en un `.md` aparte.
- **Componentes nuevos:** `components/Avatar.tsx` (círculo con iniciales sobre `primary-tint` —
  los contactos vienen del `Connections.csv` de LinkedIn, que no trae fotos) y `components/Badge.tsx`
  (pill de estado con tono `success`/`warning`/`neutral`, deliberadamente separado del azul de
  marca). Aplicados en `TablaContactos`, `FichaContacto` (prioridad de contacto) y
  `FichaCandidatura` (estado de la candidatura).
- **Refactor del resto de la UI:** reemplazo sistemático de `bg-neutral-900`/`text-neutral-*` por
  los tokens nuevos en los ~30 archivos de `frontend/src` (nav, botones, links, cards, badges,
  banners de resultado del auditor). Botones outline pasan de "borde gris que se pone azul al
  hover" a un outline real (`border-primary text-primary`) visible siempre. Links pasan de negro/
  gris a `text-primary` (el azul es el color de acción, nunca el negro). `BarraNavegacion` suma
  una marca (`marca·personal`, en Libre Franklin) que antes no existía.
- **Verificado:** `tsc`/`eslint`/`next build` limpios (24 rutas). Regresión visual completa con
  Playwright contra las 8 páginas principales + menú mobile, sin errores de consola, comparando
  contra el mockup aprobado — nav activa en azul, botones filled/outline correctos, badges y
  avatares renderizando en Networking, tipografía Libre Franklin/Plex Sans/Plex Mono cargando.

**Decisiones técnicas tomadas:**
- **Semántico separado del acento:** los badges de estado (`Badge.tsx`) nunca usan `primary` —
  usar el azul de marca como color de "activo/conectado" mezclaría identidad visual con estado
  del dato, sacándole significado a los dos (documentado también en `DISENO.md`).
- **`:focus-visible` global en vez de clases por componente:** con ~30 archivos y decenas de
  botones/links, agregar `focus-visible:ring-*` a cada uno hubiese sido repetitivo y fácil de
  olvidar en componentes futuros — una sola regla CSS cubre todo el árbol automáticamente.
- **Avatares con iniciales, no un placeholder de imagen:** los contactos de networking se cargan
  desde el CSV de conexiones de LinkedIn, que no incluye fotos — un placeholder de imagen hubiese
  sido decoración sin datos reales detrás; iniciales sobre la tinta del acento sí usa un dato real
  (nombre/apellido) que ya existe.

**Pendiente / próximos pasos:**
- El rediseño cubre navegación, botones, links, badges y avatares en los módulos con más
  interacción (networking, candidaturas, ofertas, contenido, auditor). No se tocó el detalle fino
  de cada tabla/formulario más allá de los tokens de color — si en una sesión futura se agregan
  tablas nuevas con estado, usar `Badge.tsx`/`Avatar.tsx` en vez de estilos sueltos.
- Backend y frontend quedaron corriendo al cierre de esta sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Sacar "Inicio" de la navegación, Teoría al final

**Hecho:**
- Pedido puntual: sacar la página de "Inicio" (el dashboard agregado el 19/08/2026) y mover
  "Teoría" al final de la barra de navegación.
- `components/BarraNavegacion.tsx`: se saca "Inicio" del array `ENLACES` y "Teoría" pasa a ser el
  último ítem — es contenido de referencia/consulta, no un paso de flujo de trabajo como el resto
  de los módulos, tiene más sentido al final que compitiendo por el primer lugar. La marca de la
  nav (`marca·personal`) ahora linkea a `/onboarding` en vez de `/`. `esActivo` se simplifica
  (ya no hace falta el caso especial de `href === "/"`).
- `app/page.tsx`: se reemplaza el dashboard completo por un `redirect("/onboarding")` — se
  mantiene la ruta "/" (no se borra del todo) para que un bookmark o el dominio pelado sigan
  aterrizando en algún lado con sentido, en vez de un 404.
- `app/login/page.tsx`, `app/registro/page.tsx`: `router.push("/")` → `router.push("/onboarding")`
  después de loguear/registrar, para no pasar por el redirect intermedio de `app/page.tsx`.
- `proxy.ts`: el redirect de "ya tenés sesión y estás en /login o /registro" apunta a
  `/onboarding` en vez de `/`.
- `components/onboarding/AsistenteOnboarding.tsx`: el botón al completar el wizard ("Ir al
  inicio") ya no tiene a dónde ir — pasa a "Continuar al auditor de perfil" (`/perfil`), el
  siguiente paso lógico del roadmap (`SPEC.md` sección 12) en vez de un lugar que ya no existe.
- **Verificado**: `tsc`/`eslint`/`next build` limpios (`/` queda estático, es solo un redirect).
  Con Playwright: login/registro nuevo aterriza directo en `/onboarding`, visitar `/` con sesión
  activa también redirige ahí, y la nav muestra "Teoría" al final sin "Inicio" — sin errores de
  consola.

**Decisiones técnicas tomadas:**
- **`/onboarding` como nuevo destino por defecto, no otro módulo:** es literalmente "la base de
  todo el sistema" según `SPEC.md` sección 6 — el resto de los módulos (auditor, contenido,
  ofertas) usan el perfil de marca personal como contexto, así que aterrizar ahí por defecto es
  consistente con el propio diseño del sistema, no una elección arbitraria.
- **No se borró `app/page.tsx` del todo:** dejar "/" sin ningún handler haría que cualquier
  bookmark viejo o quien tipee el dominio pelado se encuentre con un 404 en vez de terminar en la
  app — un redirect de una línea cuesta prácticamente nada y evita ese caso raro.

**Pendiente / próximos pasos:**
- Ninguno específico de este cambio. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Inputs con estilo moderno (sacar el look nativo del navegador)

**Hecho:**
- Feedback puntual: las cajas de input/select/textarea seguían con el estilo genérico del
  navegador en varios formularios — cierto sobre todo en los `<select>` (flecha nativa del SO) y
  en `<input type="file">` (botón "Elegir archivo" gris sin estilar en Networking), y varios
  formularios (filtro de Ofertas, ficha de contacto/candidatura, guía de búsqueda, análisis de
  oferta, auditor) tenían su propio `border-neutral-300`/padding suelto en vez de pasar por
  `CamposFormulario.tsx`.
- `globals.css`, dentro de `@layer base` (para que cualquier utilidad de Tailwind aplicada en un
  componente, como `CLASE_INPUT`, siga ganando sin necesidad de `!important`): estilo base para
  todo `input`/`select`/`textarea` (borde, radio, padding, transición), foco con borde azul +
  sombra suave, flecha propia para `<select>` (SVG en vez de la del sistema operativo) y el botón
  `::file-selector-button` de `<input type="file">` reestilado con el azul de marca en vez del
  botón gris nativo — una sola regla en vez de tocar cada formulario, mismo patrón ya usado para
  `h1-h3` y `:focus-visible`.
- Se sacaron las clases `rounded-md border border-neutral-300 px-2/3 py-1.5/2 text-sm` sueltas de
  `app/ofertas/page.tsx`, `FichaCandidatura.tsx`, `FichaContacto.tsx`,
  `FormularioGuiaBusqueda.tsx`, `FormularioAnalisis.tsx` y `FormularioAuditoria.tsx` — quedan sin
  className (o solo con la clase de layout que sí hace falta, como `flex-1`/`w-24`) porque ahora
  la base ya las cubre; evita que la regla nueva y las clases viejas peleen por el mismo padding.
- **Verificado**: `tsc`/`eslint`/`next build` limpios. Con Playwright: los `<select>` de Ofertas y
  Auditor muestran la flecha nueva, el input de archivo de Networking tiene el botón "Choose File"
  en azul de marca, y el estado de foco en un select muestra el borde azul — sin errores de
  consola.

**Decisiones técnicas tomadas:**
- **Base en `@layer base`, no reglas sin capa como `body`/`h1-h3`:** acá sí quiero que cualquier
  componente pueda seguir personalizando border/padding/radio con una clase de Tailwind normal si
  hace falta (por ejemplo `CLASE_INPUT` de `CamposFormulario.tsx`) — al vivir en `base`, pierde
  automáticamente contra cualquier utilidad de `@layer utilities`, que es exactamente el
  comportamiento que se busca acá (a diferencia de `body`/`h1-h3`, donde sí quería que ganara sí o sí).

**Pendiente / próximos pasos:**
- Ninguno específico. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Landing público antes del login

**Hecho:**
- Se presentó primero una vista previa (artefacto HTML publicado, sin tocar código) adaptando una
  referencia visual que pasó el usuario (landing de "Ballance", un producto de pagos ajeno): misma
  composición (eyebrow + headline + subcopy + dos CTA + espacio para imagen) pero sin su logo ni
  su menú, con copy real del sistema y la paleta "Azul Trayectoria" en vez de navy+naranja.
  Aprobada la vista previa, se pidió implementarla como primera pantalla del sistema, antes del
  login, con una opción de "Iniciar sesión" agregada de forma prolija.
- `app/page.tsx`: pasa de ser un redirect a `/onboarding` (sesión del 20/08/2026 anterior) a ser
  el landing público real — eyebrow, headline "Tu marca, sin fricción", copy sobre el sistema,
  botón outline "Ver cómo funciona" (→ `/teoria`, que al no tener sesión termina pidiendo login —
  aceptable, patrón común de gatear contenido detrás del signup) y botón filled blanco
  "Crear cuenta" (→ `/registro`). Arriba a la derecha, un link minimalista "Iniciar sesión →" en
  vez de un botón pesado — es la única pieza de navegación que tiene la página, a propósito
  (nada de logo ni menú, tal como se pidió sobre la referencia). El espacio donde iba la foto de
  la referencia queda vacío, reservado para una imagen propia futura.
- `proxy.ts`: "/" pasa a ser ruta pública (antes solo lo eran `/login`, `/registro` y `/api/auth`)
  para que un visitante sin sesión pueda verla. Un usuario que ya está logueado y pisa "/" (o
  vuelve a `/login`/`/registro`) sigue yendo directo a `/onboarding`, mismo comportamiento de
  antes — el landing nunca se le muestra a alguien que ya está adentro.
- `globals.css`: nueva clase `.landing-hero` con el degradé oscuro de la referencia, adaptado a
  los tonos de "Azul Trayectoria" (con un cuarto tono, `#0B1F3A`, que no es un token del sistema —
  es el primario oscurecido para dar el contraste dramático del original sin salirse de la familia
  de color). Es la única pantalla oscura de toda la app, documentado como excepción deliberada: es
  la puerta de entrada antes del login, no una pantalla del producto en sí, que sigue siendo
  100% clara (`documentacion/DISENO.md`).
- **Verificado**: `tsc`/`eslint`/`next build` limpios (`/` queda estático). Con Playwright: un
  visitante sin sesión ve el landing completo (desktop y mobile) y los links "Iniciar sesión" /
  "Crear cuenta" llevan a `/login`/`/registro`; un usuario con sesión que visita "/" termina en
  `/onboarding` sin ver el landing — sin errores de consola.

**Decisiones técnicas tomadas:**
- **"Ver cómo funciona" apunta a `/teoria` (ruta protegida) en vez de una página nueva:** no hay
  contenido público de "cómo funciona" todavía — crear una página nueva solo para este link era
  más de lo pedido. Un visitante sin sesión que lo clickea termina en `/login`, que es un patrón
  aceptado (contenido gateado detrás del signup), documentado acá para que quede claro que es
  intencional y no un bug si se repite el reporte.
- **El degradé del hero no se agrega a `@theme` como tokens nuevos:** `documentacion/DISENO.md`
  define la paleta para el producto (100% claro); este degradé se usa en un solo lugar y es una
  licencia deliberada del landing, no algo para reutilizar en el resto de la app — agregarlo como
  tokens globales hubiese sugerido lo contrario.

**Pendiente / próximos pasos:**
- El espacio para la imagen del hero sigue vacío — pendiente de que el usuario provea una imagen
  propia o pida contenido ahí.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Mismo degradé del landing en /login y /registro

**Hecho:**
- Pedido puntual: que "Iniciar sesión" y "Crear cuenta" compartan el mismo degradé que el landing.
- `app/login/page.tsx` y `app/registro/page.tsx`: el `<main>` pasa de `bg-neutral-50` a la clase
  `.landing-hero` (la misma que ya usaba `app/page.tsx`) — la card blanca del formulario queda
  igual, solo cambia el fondo detrás. Comentario de `globals.css` actualizado para reflejar que
  `.landing-hero` ahora es compartida por las tres pantallas previas al login, no solo el landing.
- **Verificado**: `tsc`/`eslint`/`next build` limpios. Con Playwright: `/login` y `/registro`
  muestran el mismo degradé oscuro que `/`, con la card del formulario legible encima.

**Pendiente / próximos pasos:**
- Ninguno específico. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Revertido: recuadro azul en las cards principales

**Hecho:**
- El usuario probó el cambio anterior (`4fe5abe`, recuadro `border-2 border-primary` en la card
  principal de cada página) y no le gustó el resultado — pidió revertirlo. `git revert --no-edit
  4fe5abe` (commit `f62bcf9`), sin tocar nada más. Las cards vuelven al borde gris fino
  (`border border-border`) de antes en los 12 archivos afectados.
- **Verificado**: `tsc`/`eslint` limpios tras el revert.

**Decisiones técnicas tomadas:**
- **`git revert`, no `reset`:** mantiene el historial completo (se ve que se probó y se descartó,
  con el motivo) en vez de borrar el commit como si nunca hubiese existido.

**Pendiente / próximos pasos:**
- El pedido original ("las boxes de las distintas páginas") sigue sin una solución visual
  aplicada — si el usuario pide otra variante (otro grosor, otro color, un acento distinto en vez
  de un borde completo), evaluarlo desde cero en vez de reintentar la misma idea.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [20/08/2026] — Reconstrucción completa: tres trackers (Contactos, Candidaturas, Contenido)

**Hecho:**
- Pedido explícito del usuario: eliminar todo tracker existente (Networking y Candidaturas viejos,
  backend y frontend) y reconstruir tres trackers independientes con base visual/técnica
  compartida pero datos propios — Contactos, Candidaturas laborales, Contenido que posteamos —
  accesibles desde una page nueva `/trackers` que deja elegir cuál usar. Antes de codear se
  presentó un plan de datos/estructura y se esperó confirmación (`AskUserQuestion` para dos
  decisiones: qué hacer con el módulo Ofertas existente, y si mantener las funciones de IA); el
  usuario confirmó "mantenerlo separado, sin tocar" para Ofertas y "mantener la IA como capa
  extra" para score de alineación / mensajes de reconexión / score de compatibilidad.
- **Backend** — paquete nuevo `com.proyecto.trackers.{contactos,candidaturas,contenido}`,
  migración `V11__reconstruir_trackers.sql` (dropea las tablas viejas de `networking` y
  `candidaturas`, crea `tracker_contactos`, `tracker_contactos_interacciones`,
  `tracker_candidaturas`, `tracker_candidaturas_eventos`, `tracker_contenido`, todas con
  `usuario_id` y FKs opcionales `contacto_id` en candidaturas/contenido). Cada tracker es
  Entity → Repository → dto → Servicio → Controlador, con CRUD completo (crear/listar/obtener/
  actualizar parcial incluido cambio de etapa/eliminar). Se portó `ImportadorConnectionsCsv` y
  `CalculadoraScoreAlineacion` desde el `networking` viejo (adaptados al esquema nuevo: contactos
  importados por CSV entran en etapa `"contactado"`, no `"objetivo"`) y se agregó
  `CandidaturaServicio.resumen()` (total/activas/tasa de avance). Se eliminó por completo
  `com.proyecto.networking` y las clases de candidatura de `com.proyecto.ofertas` (el resto del
  módulo Ofertas — búsqueda, keywords, análisis de oferta con IA — quedó intacto). `ManejadorExcepciones`
  actualizado a las excepciones nuevas.
- **Frontend** — `lib/tipos.ts` con los tipos de los tres trackers; proxies en
  `app/api/trackers/{contactos,candidaturas,contenido}/**` (incluido el multipart de importar
  CSV); componentes compartidos `components/trackers/TableroKanban.tsx` (tablero genérico por
  columnas, reutilizado por los tres) y `ToggleVista.tsx` (selector tablero/tabla o agenda/tablero
  vía searchParam, para que la vista sobreviva a un refresh); por tracker: formulario de alta
  colapsable, tablero, tabla (Contactos/Candidaturas) o agenda cronológica (Contenido, en vez de
  grilla de mes — con pocos ítems por usuario una lista ordenada por fecha se lee más rápido y
  evita construir un calendario completo), ficha de detalle con edición/eliminación. El contacto
  vinculado en Candidaturas y Contenido se elige de un `<select>` poblado con los contactos
  existentes, nunca se retipea. `app/trackers/page.tsx` es el hub con las tres cards de entrada.
  `BarraNavegacion.tsx`: el link muerto "Networking" (apuntaba a una ruta ya borrada) se reemplaza
  por "Trackers" → `/trackers`.
- Colores de acento nuevos en `globals.css`/`documentacion/DISENO.md`: Candidaturas `#0F7A6B`
  (teal), Contenido `#6B4A99` (violeta); Contactos reusa el azul primario. Separados a propósito
  de los colores de estado (verde/ámbar) — son acento de identidad de sección, no semántica.
- **Verificado**: backend — `mvn test` 69/69 verdes; frontend — `tsc --noEmit`/`eslint`/`next
  build` limpios (28 rutas generadas, ninguna referencia a las rutas viejas eliminadas). Backend
  reiniciado en caliente: Flyway aplicó `V11` sin errores sobre la base existente. Verificación
  funcional end-to-end con Playwright contra el sistema real corriendo (login real, no mocks):
  hub, tablero/tabla/ficha de Contactos, tablero/tabla/resumen/ficha de Candidaturas (con contacto
  vinculado visible), agenda/tablero/ficha de Contenido (con contacto vinculado visible), mover de
  etapa vía `<select>` en el tablero (confirmado: el contador de columna se actualiza), alta de
  contacto vía formulario (confirmado: aparece en la columna correcta), CRUD completo probado
  también por API directa (crear/listar/actualizar/eliminar en los tres, `204` en los deletes).
  Vista mobile (390px) del tablero de Contactos: columnas se apilan en una sola columna, todo
  legible y accionable. Sin errores de consola ni de página durante toda la corrida. Datos de
  prueba borrados al terminar.

**Decisiones técnicas tomadas:**
- **Ofertas queda completamente separado**: el usuario lo pidió explícito ("mantenerlo separado,
  sin tocar"). El único acoplamiento que queda es que "Guardar como candidatura" desde Ofertas
  hace `POST /api/trackers/candidaturas` — un llamado a la API pública del tracker, no una
  dependencia de código entre paquetes.
- **La IA queda como capa opcional sobre el esquema simplificado**: `scoreAlineacion` en Contacto
  y `scoreCompatibilidad`/`tipoContacto`/`valorContacto`/`recomendacionContacto` en Candidatura
  siguen existiendo, pero nada los hace obligatorios — un contacto o candidatura creados a mano
  simplemente no los tienen (quedan `null`), y la ficha los muestra solo si están presentes.
- **Alta vía formulario colapsable, no modal**: evita construir un componente de modal
  (focus trap, overlay, centrado) para un caso de uso simple, y en mobile un formulario que empuja
  el contenido hacia abajo funciona mejor que un modal centrado.
- **`TableroKanban` es un componente genérico compartido**: recibe columnas + items + cómo
  renderizar cada card, en vez de repetir la grilla de tablero en cada uno de los tres trackers —
  es la "base técnica coherente" que pidió el pedido original, aplicada donde realmente hay
  duplicación real (la mecánica de agrupar-por-columna), no forzada en las partes que sí difieren
  entre trackers (campos de cada card, columnas del `<table>`).

**Pendiente / próximos pasos:**
- Ninguno específico para este pedido — los tres trackers están completos y verificados.
  Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Logo de marca·personal en login y registro

**Hecho:**
- Pedido puntual: mostrar el logo de la marca en las pantallas de login y registro. La app no
  tiene un logo en imagen — la marca es el wordmark tipográfico "marca·personal" que ya usa
  `BarraNavegacion.tsx` (`font-display`, negrita, `·` como separador). Se agregó ese mismo
  wordmark, en blanco y a mayor tamaño (`text-2xl`) por tratarse del momento principal de marca en
  la pantalla (no un ítem de navegación secundario), centrado arriba de la card del formulario en
  `app/login/page.tsx` y `app/registro/page.tsx` — ambas comparten el fondo `.landing-hero`, así
  que el wordmark en blanco tiene contraste suficiente sin tocar el degradé. Enlaza a `/`.
- **Verificado**: `tsc --noEmit` limpio. Con Playwright: wordmark visible y centrado en ambas
  páginas, legible sobre el degradé oscuro, sin romper el layout de la card.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Refactor del generador de contenido: YouTube → prompt, biblioteca de imágenes de ejemplo, historial a su propia ruta

**Hecho:**
- Pedido del usuario, acordado por chat antes de codear (sin plan escrito formal esta vez, pero
  con dos rondas de aclaración): la pantalla de `/contenido` pasa a dividirse en dos columnas.
  Izquierda: pegar un link de YouTube genera (opcionalmente) un prompt de tema editable — no
  reemplaza escribir el tema a mano, es una sugerencia. Derecha: formato(s) a generar + una
  biblioteca de imágenes de ejemplo curadas por el usuario, que el backend usa automáticamente
  como referencia visual real al generar. El historial (acá y en el Auditor de perfil) pasa de
  estar inline en la página a un botón "Ver historial" arriba a la derecha que lleva a una ruta
  propia.
- **YouTube → prompt** (`com.proyecto.contenido.youtube.ExtractorYoutube`): no existe una API
  oficial para bajar la transcripción de un video ajeno sin ser su dueño, así que se lee la
  página pública del video y se extrae el JSON embebido `ytInitialPlayerResponse` (misma técnica
  no oficial que usan las libs de "youtube transcript" más conocidas) — un parser por conteo de
  llaves (`encontrarCierreJson`), no una regex frágil, para no cortar el JSON si `};` aparece
  dentro de un string. Si hay subtítulos, se usa la transcripción completa (recortada a 12.000
  caracteres); si no, se cae a título + descripción del video (vienen en el mismo JSON, sin
  request extra). `POST /api/contenido/youtube/prompt` le pasa ese contenido a Claude para
  sintetizar un prompt de tema, y devuelve también `fuente` ("transcripcion" | "metadata") para
  que el frontend avise si la señal es más débil. Probado en vivo contra YouTube real (sin
  ANTHROPIC_API_KEY configurada en este entorno): la extracción llega hasta el llamado a Claude y
  falla ahí con 503 esperado — confirma que el fetch + parseo de YouTube funciona de punta a
  punta.
- **Biblioteca de imágenes de ejemplo**: tabla nueva `imagenes_ejemplo_contenido` (formato, pilar
  opcional, archivo en filesystem local — `AlmacenImagenesEjemplo`, sin integración a storage en
  la nube) + `posteo_generado_imagenes` (qué imágenes participaron de cada generación). A
  diferencia de la biblioteca de ejemplos de texto, acá no hay semilla compartida: cada imagen es
  siempre del usuario que la subió. `ContenidoServicio.generarParaFormato` selecciona hasta 4
  imágenes por formato (`SelectorImagenesEjemplo`, ordenado por `vecesUsadaEnPosteoGustado` desc
  y de ahí por más recientes) y arma el mensaje a Claude como contenido multimodal
  (`AnthropicCliente.generarJsonConImagenes`, nuevo método que reutiliza el mismo parseo de JSON
  que la versión de solo texto). Cuando un posteo se marca "usado", además de alimentar la
  biblioteca de ejemplos de texto (ya existía), cada imagen que participó de esa generación suma
  1 a su contador — la semilla de un futuro sistema de scoring de imágenes (explícitamente fuera
  de alcance de este pedido, el usuario lo pidió "para más adelante"), no el scoring en sí.
  Endpoints nuevos: `POST/GET /api/contenido/imagenes-ejemplo`, `DELETE .../{id}`,
  `GET .../{id}/archivo` (sirve el binario, chequeo de dueño).
- **Historial → ruta propia**: `/contenido/historial` y `/perfil/historial` (nuevas), con un
  `BotonVerHistorial` compartido. `/perfil/page.tsx` sigue trayendo el historial completo
  server-side (necesario como guard de sesión real — antes esa fetch era lo único que autenticaba
  la página, y `FormularioAuditoria` no necesita datos propios) pero solo muestra la última
  auditoría como referencia rápida al lado del botón, el resto vive detrás del link. Los
  historiales "por fila" de Candidaturas/Contactos (eventos/interacciones dentro de la ficha de
  cada uno) quedaron sin tocar — no compiten por espacio en una lista principal como estos dos.
- **Verificado**: backend — `mvn test` 85/85 verdes (incluye tests nuevos de
  `SelectorImagenesEjemplo`, `ExtractorYoutube` con URLs reales de distintos formatos y el parser
  de JSON/XML por conteo de llaves y regex, y la rama de imágenes/YouTube de
  `ContenidoServicioTest`). Frontend — `tsc`/`eslint`/`next build` limpios (36 rutas). Backend
  reiniciado en caliente: Flyway aplicó `V12` sin errores. Verificación funcional con Playwright
  contra el sistema real: layout de dos columnas en `/contenido`, error visible al pegar un link
  que no es de YouTube, subida y listado de una imagen de ejemplo, navegación a
  `/contenido/historial` y `/perfil/historial` y vuelta, vista mobile de `/contenido` (las dos
  columnas se apilan, todo usable). Sin errores de consola ni de página. Probado también por API
  directa: subir/listar/servir/eliminar imagen (204 en el delete), YouTube con URL inválida (400)
  y con un video real de YouTube. Datos de prueba borrados al terminar.

**Decisiones técnicas tomadas:**
- **Extracción de YouTube es no oficial y se documenta como tal** (javadoc de
  `ExtractorYoutube`): no hay forma oficial de bajar la transcripción de un video ajeno sin
  OAuth del dueño del canal. Es la misma técnica que usan las herramientas de código abierto más
  usadas para esto — puede romperse si YouTube cambia el HTML de la página del video.
- **Selección de imágenes 100% automática, sin elegir a mano en cada generación**: igual que ya
  pasa con los ejemplos de texto — se cura la biblioteca una vez, el sistema decide qué mandar en
  cada corrida. Mantiene la curación (actividad de biblioteca) separada de la generación puntual.
- **Filesystem local para las imágenes, no storage en la nube**: coherente con que el resto del
  proyecto no tiene ninguna integración cloud — csv de contactos también es todo local. Documentado
  en `AlmacenImagenesEjemplo` como la limitación a resolver si el proyecto se despliega en un
  entorno con filesystem efímero.
- **`AnthropicCliente` se refactorizó sin tocar ninguna firma pública existente**: se extrajo un
  `enviarMensaje`/`parsearJson` privados compartidos y se agregaron métodos nuevos
  (`generarJsonConImagenes`) en vez de modificar `generarTexto`/`generarJson` — evita romper a los
  otros tres módulos que ya los usaban (auditor, ofertas, el propio generador de contenido en su
  rama sin imágenes).

**Pendiente / próximos pasos:**
- El sistema de scoring de imágenes real (más allá del contador simple actual) queda para un
  pedido futuro, tal como lo planteó el usuario.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Ajuste: imágenes de ejemplo pasan a su propia ruta

**Hecho:**
- Pedido puntual sobre el refactor anterior: la biblioteca de imágenes de ejemplo (que había
  quedado inline en la columna derecha de `/contenido`, al lado del botón "Generar contenido")
  pasa a un botón "Imágenes de ejemplo →" que lleva a `/contenido/imagenes-ejemplo` — mismo
  patrón que "Ver historial", ambos botones ahora uno al lado del otro debajo del título.
  `BotonVerHistorial` se generalizó a `BotonEnlaceSecundario` (recibe `etiqueta` en vez de tenerla
  hardcodeada) para no duplicar casi el mismo componente. `BibliotecaImagenesEjemplo` perdió su
  propio `<h2>`/párrafo explicativo (quedaban duplicados con el `<h1>`/intro de la página nueva).
- **Verificado**: `tsc`/`eslint`/`next build` limpios (33 rutas). Con Playwright: los dos botones
  aparecen juntos, el click a "Imágenes de ejemplo" navega correctamente y la página muestra el
  selector de formato, el formulario de carga y la grilla de imágenes ya subidas.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Rediseño: imágenes de ejemplo pasan de "upload por usuario" a "carpeta compartida + preferencia por usuario"

**Hecho:**
- El usuario planteó el problema correcto sobre el diseño anterior (upload por usuario a través
  de la app): quería que él mismo curara las imágenes a mano en disco, pero que cada usuario final
  pudiera tener su propia señal de "esto me gusta" sin duplicar el archivo físico por usuario. Se
  resolvió igual que ya resuelve `EjemploContenido` con el texto (semilla compartida + aprobación
  personal), pero un paso más allá: acá no hay semilla vs. personal, es **un solo archivo
  compartido + una tabla de preferencias por usuario** que solo tiene fila cuando hubo una señal
  positiva real (nunca se persiste un "no me gusta").
- **Backend**: `ImagenEjemploContenido` perdió `usuarioId`, `pilarContenido` y su contador propio
  — ahora es solo `formato + rutaArchivo (única) + mediaType`, sincronizada automáticamente contra
  `backend/storage/imagenes-ejemplo/<formato>/` (`ContenidoServicio.sincronizarDesdeDisco`, se
  corre antes de listar o de generar para ese formato): un archivo nuevo copiado a mano crea su
  fila sola, uno borrado da de baja su fila sola — no hay ningún paso manual además de
  copiar/borrar el archivo. Se agregó `ImagenEjemploPreferencia` (tabla nueva
  `imagen_ejemplo_preferencias`, única por `usuario_id + imagen_ejemplo_id`, con `contador`) — el
  mismo contador suma tanto con un "me gusta" manual como cuando un posteo que usó esa imagen se
  marca "usado" (`ContenidoServicio.actualizarEstado`). `AlmacenImagenesEjemplo` pasó de
  guardar-archivo-subido a listar-archivos-de-una-carpeta (sin upload, sin per-usuario).
  `SelectorImagenesEjemplo` ahora ordena por la preferencia de CADA usuario puntual (no un
  contador global) y cae a "más reciente" si el usuario todavía no marcó ninguna. Se sacaron los
  endpoints de subir/eliminar imagen; se agregaron `POST`/`DELETE
  /api/contenido/imagenes-ejemplo/{id}/me-gusta`. Migración `V13` (drop+recreate de las tres
  tablas involucradas — datos de desarrollo, sin necesidad de migrar filas reales).
- **Frontend**: `BibliotecaImagenesEjemplo` perdió el formulario de carga — ahora es una galería
  de solo lectura con un botón "♡ Me gusta"/"♥ Te gusta" por imagen (toggle). El mensaje de
  "sin imágenes" indica la ruta de carpeta a usar en vez de invitar a subir un archivo.
- **Verificado**: backend — `mvn test` 88/88 verdes (incluye tests nuevos de sincronización
  disco↔base en ambas direcciones — alta y baja — y de `marcarMeGusta`/`quitarMeGusta`). Frontend
  — `tsc`/`eslint`/`next build` limpios (33 rutas). Probado con un archivo real copiado a mano en
  `backend/storage/imagenes-ejemplo/meme/`: aparece solo al listar, se sirve con el content-type
  correcto, "me gusta" incrementa el contador en cada click, "quitar me gusta" lo vuelve a 0, y
  borrar el archivo del disco lo hace desaparecer de la lista en la siguiente consulta — sin
  reiniciar nada. Verificado también en el navegador con Playwright: la galería muestra la imagen
  descubierta y el botón cambia de estado visualmente al togglear.
- **Nota operativa**: durante esta sesión un `rm -rf .next` corrido mientras el servidor de
  desarrollo del frontend seguía corriendo en otro proceso lo dejó en un estado roto (las
  llamadas a `/api/auth/login` volvían 401 sin siquiera llegar al backend) — se resolvió matando
  el proceso de `next dev` y arrancándolo de nuevo limpio. Para la próxima: si hay un `next dev`
  corriendo en background, no correr `rm -rf .next` en la misma carpeta antes de un build; matar
  el dev server primero o usar un working directory / build separado.

**Decisiones técnicas tomadas:**
- **La preferencia es una tabla aparte de la imagen, no una columna en ella**: es la única forma
  de tener "una imagen, muchas preferencias personales" sin duplicar el archivo — mismo principio
  que ya usa la tabla de contactos vinculados a candidaturas/contenido (referencia, no copia).
- **El contador nunca persiste "no me gusta"**: una fila ausente ya significa "sin preferencia
  todavía", agregar una fila con contador 0 o un booleano `false` sería redundante y generaría
  una fila por cada imagen×usuario existente sin aportar información nueva.
- **Sincronización lazy (al listar/generar), no un job en el arranque**: más simple, se
  autocorrige solo, y en un sistema de uso personal la carpeta no cambia con la frecuencia
  suficiente como para justificar un watcher de filesystem.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Refactor del módulo Ofertas: pantalla dividida, keywords propias, tope de 10, análisis a su propia ruta

**Hecho:**
- Plan acordado por chat antes de codear. Cuatro cambios sobre `/ofertas`:
  1. **Keywords propias**: `PanelKeywords` gana un input + "+ Agregar" para cargar una keyword a
     mano (`origen: "manual"` — antes el `origen` era exclusivamente lo que devolvía Claude,
     comentario textual "el usuario nunca las escribe a mano" en varios lugares del código, que
     ahora solo aplica a las generadas por IA). Se puede eliminar con una × junto a cada una;
     `KeywordServicio.eliminar` valida `origen == "manual"` antes de borrar — las de IA se siguen
     gestionando solas (regenerar, desactivación automática por bajo rendimiento), sin tocar ese
     mecanismo. Endpoints nuevos: `POST /api/ofertas/keywords`, `DELETE /api/ofertas/keywords/{id}`.
  2. **Un solo botón "Buscar"**: se sacó el `<form method="get">` con "Filtrar" que buscaba solo
     al cargar la página vía `searchParams`. Ahora la búsqueda es una acción explícita de cliente
     (`PanelBusquedaOfertas`, nuevo componente) — el botón queda deshabilitado hasta que haya al
     menos una keyword activa (IA o manual); los filtros de región/país/plataforma no bloquean
     porque ya tienen default "Todas". Como la búsqueda pasó de servidor a cliente, se agregó el
     proxy `GET /api/ofertas/buscar` que antes no existía (la página le pegaba directo al backend
     desde el server component).
  3. **Tope de 10 ofertas por búsqueda**: no existía ningún límite en todo el pipeline de
     `BuscadorOfertasServicio` (combinaba todas las fuentes, cacheaba todo, devolvía todo). Se
     agregó `MAXIMO_OFERTAS_POR_BUSQUEDA = 10`, aplicado sobre `combinadas` (ordenadas por score
     descendente) **antes** de guardar en caché — así una búsqueda por esa combinación de
     keywords+filtros nunca cachea ni devuelve más de 10. El conteo de "relevantes" que decide si
     hace falta recurrir a fuentes secundarias sigue usando el total sin capar, para no alterar
     esa decisión. Frontend: pantalla dividida en dos columnas (grid con una columna de 1px como
     línea divisoria, `hidden lg:block` en mobile) y resultados paginados de a 5 (client-side,
     con el tope de 10 alcanza con 1-2 páginas).
  4. **Análisis puntual a su propia ruta**: `FormularioAnalisis` salió de `/ofertas` y pasó a
     `/ofertas/analizar`, con un botón "Analizar oferta puntual →" (mismo `BotonEnlaceSecundario`
     ya generalizado en el refactor de Contenido) al lado de "Ver candidaturas".
- **Verificado**: backend — `mvn test` 94/94 verdes (`BuscadorOfertasServicio` no tenía ningún
  test antes de este cambio; se agregaron cubriendo el tope de 10 y el caso sin keywords activas;
  `KeywordServicioTest` sumó los casos de alta/baja manual, incluido el rechazo de borrar una
  keyword de IA). Frontend — `tsc`/`eslint`/`next build` limpios (36 rutas). Probado en vivo
  contra Arbeitnow real (sin mocks): agregar/quitar keyword propia por la UI, "Buscar" deshabilitado
  sin keywords y habilitado con al menos una, resultado real capado a exactamente 10, paginado
  5+5 en dos páginas con "Anterior"/"Siguiente" (deshabilitados en los extremos), navegación a
  `/ofertas/analizar` y vuelta, vista mobile (las columnas se apilan sin la línea divisoria).

**Decisiones técnicas tomadas:**
- **Las keywords de IA no ganan un toggle manual**: el pedido era agregar keywords propias, no
  gestionar las automáticas a mano — tocar ese mecanismo no estaba pedido y hubiese sido más
  cambio del necesario.
- **El tope se aplica antes de cachear, no solo al devolver**: si se capara después de leer la
  caché, una búsqueda ya cacheada con más de 10 (de antes de este cambio) seguiría devolviendo
  más hasta que expire — capar antes de guardar hace que el propio caché nunca contenga de más,
  consistente con "el sistema no puede buscar más de 10 ofertas" tal como lo pidió el usuario.
- **Paginado 100% client-side sobre el resultado ya capado**: con el tope de 10 no vale la pena
  agregarle `page`/`size` al endpoint del backend — es más simple partir un array de a lo sumo 10
  elementos en el navegador.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Ajuste: botones a otras páginas pasan a una barra lateral fija

**Hecho:**
- Pedido puntual: en las páginas que tenían botones debajo del título llevando a otras rutas de
  la misma sección (`/contenido`: "Imágenes de ejemplo", "Ver historial"; `/perfil`: "Ver
  historial"; `/ofertas`: "Analizar oferta puntual", "Ver candidaturas"), esos botones pasan a una
  barra lateral. Componente nuevo `BarraLateralSeccion` (client, usa `usePathname` para resaltar
  el enlace activo): en desktop (`lg:`) es una columna angosta a la izquierda del contenido,
  `sticky top-6` así queda fija al scrollear sin taparse con la barra de navegación principal (no
  usa `position: fixed`, vive en el flujo normal — evita el cálculo manual de offset contra la
  altura de `BarraNavegacion`); en mobile colapsa a una fila horizontal de pills con scroll, para
  no perder el acceso a esas páginas donde no hay espacio para una columna fija.
  `BotonEnlaceSecundario` quedó sin ningún uso tras el cambio y se borró (no tenía sentido
  mantener un componente muerto).
- Las tres páginas pasaron de `<main class="mx-auto max-w-* space-y-* ...">` con los botones en
  una fila bajo el `<h1>`, a un layout `flex flex-col lg:flex-row` (columna en mobile, fila en
  desktop) con `BarraLateralSeccion` + `<main>` con el contenido de siempre.
- **Verificado**: `tsc`/`eslint`/`next build` limpios (36 rutas, sin cambios de rutas). Con
  Playwright: las tres páginas muestran la sidebar con el enlace activo resaltado en azul, click
  en "Historial" navega y resalta el nuevo activo; en mobile (390px) la fila horizontal de pills
  queda arriba y el contenido se apila debajo a ancho completo. Un primer intento sin
  `flex-col`/`lg:flex-row` en el contenedor dejaba todo en fila también en mobile (el contenido
  principal quedaba aplastado en una columna angosta) — se corrigió antes de darlo por terminado.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Ajuste: se sacan los links "← Volver" de las sub-páginas, se navega solo con las barras

**Hecho:**
- Pedido puntual: la barra de navegación (principal + la lateral de sección agregada en el ajuste
  anterior) tiene que ser el único mecanismo para moverse entre páginas — nada de un link de
  "volver atrás". Se agregó `BarraLateralSeccion` también a las 4 sub-páginas que hasta ahora
  tenían un `← Volver a X` (`/contenido/historial`, `/contenido/imagenes-ejemplo`,
  `/perfil/historial`, `/ofertas/analizar`) y se sacó ese link — ahora esas páginas muestran la
  misma barra lateral que su página principal, con el ítem correspondiente resaltado como activo.
- Las listas de enlaces por sección, que antes estaban declaradas sueltas en cada `page.tsx`,
  se centralizaron en `frontend/src/lib/navegacion-secciones.ts` (`ENLACES_CONTENIDO`,
  `ENLACES_PERFIL`, `ENLACES_OFERTAS`) — evita que la página principal y sus sub-páginas terminen
  mostrando listas ligeramente distintas si se edita una y no la otra.
- **Verificado**: `tsc`/`eslint`/`next build` limpios (36 rutas, sin cambios de rutas). Con
  Playwright: las 4 sub-páginas tienen cero apariciones del texto "Volver", muestran la barra de
  navegación principal + la lateral de sección con el ítem activo resaltado en azul.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Los trackers dejan de tener sección propia; nace el módulo Networking

**Hecho:**
- Pedido puntual: `/trackers` (el hub con las tres cards) desaparece — cada tracker pasa a vivir
  dentro de la sección a la que conceptualmente pertenece, en vez de competir por su propio lugar
  en la nav:
  - Tracker de contenido: `/trackers/contenido` → `/contenido/tracker`, con entrada "Tracker" en
    `ENLACES_CONTENIDO` (la barra lateral de la sección Contenido).
  - Tracker de candidaturas: `/trackers/candidaturas` → `/ofertas/candidaturas`, reusando la
    entrada "Ver candidaturas" que `ENLACES_OFERTAS` ya tenía (antes apuntaba a la ruta vieja).
  - Tracker de contactos: no tenía una sección natural donde encajar, así que nace el módulo
    **Networking** (`/trackers/contactos` → `/networking`), nuevo ítem en `BarraNavegacion`
    reemplazando a "Trackers". Por ahora tiene adentro únicamente el tracker (sin barra lateral
    propia — no tiene sentido una barra de un solo ítem), pero es el lugar natural para sumar más
    funciones de networking más adelante.
  - Se borró `/trackers` completo (el hub y las tres rutas viejas). Los componentes internos
    (`components/trackers/**`) no se movieron — son detalle de implementación, no rutas; solo se
    actualizaron los links hardcodeados (`router.push`, `<Link href>`) que apuntaban a las rutas
    viejas, en `FichaCandidatura`, `FichaContacto`, `FichaItemContenido`, `TableroCandidaturas`,
    `TablaCandidaturas`, `TableroContactos`, `TablaContactos`, `TableroContenido`,
    `AgendaContenido`, y `ToggleVista` (prop `base`) en las tres páginas movidas.
  - Las rutas del backend (`/api/trackers/**`) no cambiaron — esto es 100% una reorganización de
    páginas del frontend, cero tocado en el backend.
- **Verificado**: `tsc`/`eslint`/`next build` limpios (35 rutas — 4 menos que las 39 que hubiese
  habido sin la consolidación, porque `/trackers` y sus 5 páginas desaparecen y se agregan 6
  nuevas dentro de sus secciones). Con Playwright: `GET /trackers` devuelve 404, "Networking"
  reemplaza a "Trackers" en la barra principal, `/contenido/tracker` y `/ofertas/candidaturas`
  muestran la barra lateral de su sección con el ítem correcto resaltado, y un flujo completo
  crear→ver ficha→eliminar contacto en `/networking` navega correctamente a
  `/networking/{id}` y de vuelta a `/networking`.

**Decisiones técnicas tomadas:**
- **Los componentes no se movieron, solo las rutas**: `components/trackers/**` sigue existiendo
  con ese nombre — es un detalle de organización de código, no algo que el usuario ve, así que
  moverlo/renombrarlo hubiese sido churn sin beneficio real para este pedido.
- **Networking sin barra lateral propia todavía**: con un solo ítem adentro, una barra lateral de
  una sola entrada no aporta nada — se agrega el día que haya un segundo ítem que justifique la
  navegación secundaria.

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Ajuste: la barra lateral queda en la misma posición en todas las páginas

**Hecho:**
- Bug de layout: cada página envolvía la fila `sidebar + contenido` en su propio
  `mx-auto max-w-Nxl` (4xl en Perfil, 6xl en Contenido/Ofertas-analizar/Candidaturas, 7xl en
  Ofertas) — como esa fila se centraba como unidad con un ancho distinto por página, la sidebar
  (primer hijo del flex) terminaba en una coordenada X distinta según qué tan angosto o ancho
  fuera el contenido de esa página en particular.
- Se sacó el `mx-auto`/`max-w-Nxl` de la fila exterior en las 11 páginas que usan
  `BarraLateralSeccion` (`/contenido`, `/contenido/historial`, `/contenido/imagenes-ejemplo`,
  `/contenido/tracker`, `/contenido/tracker/[id]`, `/perfil`, `/perfil/historial`, `/ofertas`,
  `/ofertas/analizar`, `/ofertas/candidaturas`, `/ofertas/candidaturas/[id]`) — la fila ahora
  ocupa el ancho completo con un padding fijo (`px-6`), así la sidebar arranca siempre en la
  misma coordenada. El ancho máximo de cada página se movió a un `<div className="mx-auto
  max-w-Nxl">` interno, dentro de `<main>`, que sigue centrando el contenido en el espacio que
  queda a la derecha de la sidebar — cada página conserva su ancho previsto, solo cambió qué
  contenedor lo aplica.

**Verificado:**
- `tsc`/`eslint`/`next build` limpios (35 rutas, sin cambios de rutas). Con Playwright: medí el
  `boundingBox()` del `<aside>` en `/perfil`, `/contenido`, `/ofertas`, `/contenido/tracker` y
  `/ofertas/candidaturas` — las cinco dan exactamente `x: 24, width: 208`, sin importar el ancho
  de contenido de cada página. Confirmado también visualmente y en mobile (sigue colapsando a la
  fila horizontal de pills sin romperse).

**Pendiente / próximos pasos:**
- Ninguno. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Teoría gana barra lateral; Networking también, para que ninguna sección quede afuera

**Hecho:**
- Pedido puntual: `/teoria` también debía tener la barra lateral de sección, con los temas que
  trata. Reemplazó la fila horizontal de pills por categoría que iba arriba de la página
  (`ENLACES_TEORIA`, nuevo en `navegacion-secciones.ts`) — son anclas a la misma página
  (`/teoria#empleabilidad`, etc.), no rutas distintas, pero usan el mismo componente
  `BarraLateralSeccion` para que se vean y se posicionen igual que en el resto de la app.
- El usuario pidió explícitamente que la posición sea la misma "siempre, en cualquier sección,
  sin importar el tamaño" — así que además de Teoría, se le agregó la barra también a
  **Networking** (`ENLACES_NETWORKING`, un solo ítem: "Contactos"), que hasta ahora era la única
  sección sin barra lateral (decisión explícita de una sesión anterior, revisada acá: la
  consistencia de posición pesa más que evitar una barra de un solo ítem).
- **Verificado**: `tsc`/`eslint` limpios. Con Playwright: medí `boundingBox()` del `<aside>` en
  las 5 secciones (`/teoria`, `/networking`, `/contenido`, `/perfil`, `/ofertas`) — las cinco dan
  `x: 24, width: 208`, sin excepción. El click en el ítem "Networking" de la barra lateral de
  Teoría navega correctamente a `/teoria#networking` (con scroll a esa sección).
- **Nota operativa**: un `rm -rf .next` corrido mientras el `next dev` seguía corriendo (para
  forzar una recompilación limpia antes de `tsc`) volvió a corromper el dev server — mismo
  problema documentado en una entrada anterior de hoy, esta vez con el build fallando en seco
  (`ENOENT routes-manifest.json`). Se resolvió matando el proceso y arrancándolo de nuevo. **Para
  la próxima: directamente no correr `rm -rf .next` con el dev server vivo, ni una vez** — ni
  `tsc` ni `eslint` lo necesitan (leen el código fuente, no `.next`), así que no hay ninguna razón
  real para borrarlo en este flujo.

**Pendiente / próximos pasos:**
- Ninguno funcional. Se completó la verificación con `tsc`/`eslint`/Playwright contra el sistema
  real; no se corrió `next build` en esta entrada para no arriesgar corromper el dev server activo
  de nuevo (ver nota operativa) — si hace falta confirmar el build de producción, correrlo con el
  dev server detenido.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Networking se divide en Carga de contactos + Tracker; reorden del navbar

**Hecho:**
- Pedido puntual: dentro de Networking, separar la carga de contactos (alta manual + import de
  CSV) del tracker (tablero/tabla de seguimiento) en dos páginas, con dos ítems en la barra
  lateral. `/networking` pasó a ser "Carga de contactos" (solo los dos formularios); el tracker se
  movió a `/networking/tracker` (y su ficha a `/networking/tracker/[id]`, antes `/networking/[id]`).
  `ENLACES_NETWORKING` ahora tiene dos ítems. Se actualizaron las referencias hardcodeadas que
  apuntaban a la ruta vieja de la ficha (`TableroContactos`, `TablaContactos`, y el
  `router.push` de `FichaContacto` al eliminar).
- Reorden de la barra de navegación principal, pedido explícito del usuario: Onboarding — Ofertas
  — Contenido — Networking — Auditor de perfil — Teoría (antes Auditor de perfil iba justo
  después de Onboarding).
- **Verificado**: `tsc`/`eslint` limpios. Con Playwright (contra el sistema real, sin mocks):
  el navbar lee en el orden pedido; flujo completo crear contacto en "Carga de contactos" → ver
  que aparece en `/networking/tracker` → abrir su ficha en `/networking/tracker/{id}` → eliminar
  → vuelve a `/networking/tracker`. Sin errores de página ni de consola.

**Pendiente / próximos pasos:**
- Ninguno funcional. No se corrió `next build` en esta entrada (mismo motivo que la anterior: no
  arriesgar el dev server activo) — confirmar con un build limpio si hace falta, con el dev server
  detenido.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Los módulos arrancan siempre a la misma distancia de la barra lateral

**Hecho:**
- Pedido puntual: "por cada seccion los modulos dentro de ellas no tengan un margen variable con
  el side bar. siempre los modulos arrancan desde el mismo lugar (cerca de side bar)." Una entrada
  anterior ya había fijado la posición del propio `<aside>` (sacando el `mx-auto max-w-Nxl` de la
  fila exterior), pero el contenido de `<main>` seguía envuelto en un `<div className="mx-auto
  max-w-Nxl ...">` interno — ese `mx-auto` centraba el contenido dentro del espacio `flex-1`
  restante (de ancho constante), y como cada página define su propio `max-w` (de `max-w-2xl` a
  `max-w-7xl`), el margen izquierdo entre la barra y el contenido variaba de página en página.
- Se sacó el `mx-auto` del wrapper interno en las 15 páginas que usan `BarraLateralSeccion`
  (`perfil`, `perfil/historial`, `networking`, `networking/tracker`, `networking/tracker/[id]`,
  `teoria`, `ofertas`, `ofertas/analizar`, `ofertas/candidaturas`, `ofertas/candidaturas/[id]`,
  `contenido`, `contenido/historial`, `contenido/tracker`, `contenido/tracker/[id]`,
  `contenido/imagenes-ejemplo`) — el contenido queda pegado al `gap-8` de la fila exterior en vez
  de centrado en el espacio sobrante. Se dejó afuera a propósito `AsistenteOnboarding.tsx`: es un
  wizard standalone sin `BarraLateralSeccion`, su `mx-auto` no tiene el mismo problema.
- **Verificado**: `tsc`/`eslint` limpios. Con Playwright (contra el sistema real): medí
  `boundingBox()` del `<aside>` y del primer `<div>` de `<main>` en 7 páginas con `max-w` distinto
  (`max-w-2xl` a `max-w-7xl`). Las 7 dan `aside x: 24` y `contenido x: 264` sin excepción — el
  ancho del contenido varía (672px a 1152px, como corresponde a cada `max-w`), pero el punto de
  arranque ya no.

**Decisiones técnicas:**
- Primer intento de aplicar el cambio con un loop `for f in $FILES; do sed ...; done` no
  funcionó — el `sed` final falló silenciosamente y ningún archivo quedó modificado (confirmado
  con un segundo grep). Se resolvió con `find src/app -name "page.tsx" -exec grep -l ... \; -exec
  sed -i '' ... \;`, que sí aplicó el cambio en los 15 archivos. Para próximos cambios masivos por
  archivo, preferir `find -exec` en vez de `for ... in $(...)`.

**Pendiente / próximos pasos:**
- Ninguno funcional. No se corrió `next build` en esta entrada (mismo motivo de siempre: no
  arriesgar el dev server activo con `rm -rf .next`) — confirmar con un build limpio si hace
  falta, con el dev server detenido.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Se sacan los enlaces por categoría de la barra lateral de Teoría (bug)

**Hecho:**
- El usuario reportó que la barra lateral de Teoría estaba "bugeada": los enlaces por categoría
  (anclas `/teoria#empleabilidad`, etc.) no cambiaban de tema al hacer clic. Pedido explícito:
  "elimina toddo los temas".
- Se redujo `ENLACES_TEORIA` (`src/lib/navegacion-secciones.ts`) a un solo ítem, "Todos los
  temas" → `/teoria`, sacando las cinco anclas por categoría. Se mantiene la barra lateral en sí
  (con un solo ítem) para no romper la regla de sesiones anteriores de que cada sección la tenga,
  siempre en la misma posición — la alternativa de sacarla del todo hubiera vuelto a mover el
  contenido de Teoría respecto del resto de las secciones.
- El agrupamiento visual de conceptos por categoría (`CATEGORIAS`, con sus `<h2>` e `id` por
  sección) sigue en la página — no era lo que estaba roto, solo dejó de pretender ser también la
  navegación de la barra lateral. Se actualizó el comentario que lo explicaba.

**Verificado:**
- `tsc --noEmit` y `eslint` (`src/app/teoria`, `src/lib/navegacion-secciones.ts`) limpios.

**Pendiente / próximos pasos:**
- Ninguno funcional. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Vuelven las anclas por tema a la barra lateral de Teoría (esta vez sin el bug)

**Hecho:**
- Pedido puntual: en la barra lateral de Teoría, agregar todos los temas y sacar el ítem único
  "Todos los temas" que había quedado de la entrada anterior. El pedido anterior había revertido
  las anclas por categoría porque el clic "no cambiaba de tema visiblemente" — la causa real (no
  diagnosticada en su momento) era que `BarraLateralSeccion` resaltaba el ítem activo comparando
  `pathname === href` exacto, y un hash (`/teoria#empleabilidad`) nunca cambia `pathname`, así que
  ningún ítem con ancla podía resaltarse jamás, aunque el scroll sí funcionara.
- `BarraLateralSeccion.tsx` ahora trackea qué ancla está activa con scroll-spy real
  (`IntersectionObserver` sobre los `id` de cada `<section>`, con `rootMargin` para que la sección
  se marque activa cuando cruza cerca del top del viewport, no recién al llegar al fondo) y hace
  scroll suave (`scrollIntoView`) al hacer clic en vez de depender de la navegación default de
  `Link`. Los enlaces sin `#` (el resto de las secciones) siguen usando el resaltado por pathname
  exacto de siempre — no se tocó su comportamiento.
- `lib/navegacion-secciones.ts`: `CATEGORIAS_TEORIA` (las 5 categorías: empleabilidad, marca
  personal, networking, búsqueda estratégica, bienestar en la búsqueda) pasó a ser la única fuente
  de verdad, exportada — `ENLACES_TEORIA` se deriva de ahí (`href: /teoria#${valor}`) y
  `app/teoria/page.tsx` importa la misma constante para agrupar los conceptos, en vez de tener dos
  arrays duplicados que podían desincronizarse (el problema que ya había anticipado el comentario
  de la entrada anterior).

**Verificado:**
- `tsc --noEmit` y `eslint` (los 3 archivos tocados) limpios.
- **No se verificó de forma interactiva en navegador** (clic real + scroll-spy en vivo): no hay
  Playwright instalado en este entorno (`frontend/package.json` no lo tiene como dependencia) ni
  ninguna herramienta de browser automation disponible en esta sesión, y `curl` no sirve para
  probar `IntersectionObserver`/scroll suave al ser comportamiento 100% de cliente. Queda pendiente
  confirmarlo a mano en el navegador (o instalar Playwright) antes de dar el fix por probado en
  los términos que vienen usando las entradas anteriores de esta bitácora.

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que el resaltado de la ancla activa se ve bien al hacer clic y al
  scrollear manualmente entre secciones (no solo que compila).
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Icono de notificaciones y de usuario en la barra principal

**Hecho:**
- Pedido puntual: un icono de notificaciones al lado de "Cerrar sesión" que lleve a una página de
  notificaciones (todavía sin contenido), y un icono de usuario en el propio botón de "Cerrar
  sesión".
- `components/BarraNavegacion.tsx`: se agregaron `IconoCampana` e `IconoUsuario`, dos SVG inline
  de trazo simple en `currentColor` (sin sumar una librería de iconos para dos casos puntuales,
  consistente con que el proyecto no tenía ninguna en `package.json`). El botón de "Cerrar sesión"
  ahora lleva el icono de usuario como prefijo; al lado se agregó un link-icono (campana) hacia
  `/notificaciones`, resaltado con el mismo patrón `aria-current`/azul primario que el resto de los
  links de la barra cuando `pathname` coincide. Se replicó lo mismo en el menú mobile (ahí la
  campana lleva también la etiqueta "Notificaciones" en texto, siguiendo el estilo del resto de
  los ítems del menú, que no son solo-ícono).
- `documentacion/DISENO.md` dice explícitamente "sin iconografía decorativa ni ilustraciones — los
  únicos símbolos son funcionales (✕/☰ del menú mobile, ✓ del indicador de progreso)" — se
  documentó en un comentario por qué estos dos iconos nuevos entran dentro de esa regla (son
  funcionales: navegación e identificación de la acción de cerrar sesión, no decorativos) en vez
  de ignorarla.
- `app/notificaciones/page.tsx`: página nueva, placeholder de solo lectura ("Todavía no hay
  notificaciones."), sin `BarraLateralSeccion` a propósito — esa barra es para sub-páginas dentro
  de un módulo y esta página no tiene ninguna todavía. Queda protegida automáticamente por
  `src/proxy.ts` (protege todas las rutas salvo `/`, `/login`, `/registro` y `/api/auth/*`, sin
  necesidad de tocar nada ahí). No hay ningún módulo de notificaciones en `SPEC.md` — es un pedido
  ad hoc fuera del roadmap, documentado acá para que quede constancia de que existe una página sin
  funcionalidad real todavía si una sesión futura se pregunta por qué.
- **Ajuste el mismo día:** el usuario reportó que el icono de usuario se veía chico al lado del de
  campana en desktop — `IconoUsuario` pasó de `h-4 w-4` a `h-5 w-5` (mismo tamaño que
  `IconoCampana`) en el botón de "Cerrar sesión" de la barra desktop. En el menú mobile ya
  compartían `h-4 w-4` los dos, no hizo falta tocar nada ahí.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraNavegacion.tsx`, `app/notificaciones/page.tsx`) limpios.
- No se verificó de forma interactiva en navegador (mismo motivo que la entrada anterior: no hay
  Playwright ni otra herramienta de browser automation disponible en esta sesión).

**Pendiente / próximos pasos:**
- Confirmar visualmente en un navegador que los dos iconos se ven bien alineados junto al resto de
  la barra, en desktop y mobile.
- `/notificaciones` sigue sin ningún contenido ni backend propio — si en algún momento se decide
  construir un sistema de notificaciones real, hace falta definirlo primero en `SPEC.md`.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Cerrar sesión lleva al landing, no al login

**Hecho:**
- Pedido puntual: al cerrar sesión, ir a la landing pública en vez de `/login`.
- `components/BarraNavegacion.tsx`, función `cerrarSesion`: `router.push("/login")` →
  `router.push("/")`. No hizo falta tocar `src/proxy.ts` — "/" ya es ruta pública (landing) desde
  la entrada del 20/08/2026, y sin cookie de sesión (recién borrada por el `POST
  /api/auth/logout` que se dispara antes del push) el usuario la ve directo, sin redirect extra a
  `/login`.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraNavegacion.tsx`) limpios.
- No se verificó de forma interactiva en navegador (mismo motivo que las dos entradas anteriores:
  no hay Playwright ni otra herramienta de browser automation disponible en esta sesión).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que cerrar sesión efectivamente muestra el landing y no un
  parpadeo hacia `/login`.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Transición suave entre pantallas

**Hecho:**
- Pedido puntual: animaciones suaves al navegar entre pantallas.
- `components/TransicionPagina.tsx` (nuevo, client component): envuelve `{children}` en
  `app/layout.tsx` usando `usePathname()` como `key` del `<div>` — al cambiar de ruta, React
  desmonta y remonta ese div, así que la animación CSS arranca de nuevo en cada pantalla en vez de
  una sola vez al cargar la app. `usePathname()` no incluye el hash, así que las anclas de Teoría
  (`/teoria#categoria`, entrada anterior de esta misma bitácora) no disparan la animación — solo
  navegaciones de página real.
- `globals.css`: clase `.transicion-pagina` con un `@keyframes entrada-pantalla` (fade + 4px de
  `translateY`, 0.22s) y `@media (prefers-reduced-motion: reduce)` que la desactiva por completo
  para quien tenga esa preferencia de accesibilidad activada.
- CSS puro a propósito, sin sumar Framer Motion ni ninguna librería de animación — coherente con
  que el proyecto no tiene ninguna dependencia de UI hoy (mismo criterio que los iconos SVG inline
  de la entrada anterior).

**Verificado:**
- `tsc --noEmit` y `eslint` (`TransicionPagina.tsx`, `layout.tsx`) limpios. `curl` contra el dev
  server real confirma que `/` y `/login` siguen sirviendo 200 después del cambio (sin error de
  compilación ni de runtime).
- No se verificó de forma visual/interactiva en navegador (mismo motivo que las entradas
  anteriores: no hay Playwright ni otra herramienta de browser automation disponible en esta
  sesión) — no se pudo confirmar que la animación efectivamente se vea suave y no "salte".

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que la transición se ve bien (timing, que no haya parpadeo raro
  en páginas con `redirigirSiSesionInvalida` u otros redirects server-side).
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — "Onboarding" → "Primeros pasos", "Networking" → "Contactos" en el nombre visible

**Hecho:**
- Pedido puntual: reemplazar esos dos préstamos del inglés por una alternativa en español en el
  nombre que ve el usuario (coherente con la regla de `CLAUDE.md` sección 0 de que todo el código,
  y en particular la UI, va en español — estas dos eran las únicas excepciones que quedaban en la
  navegación principal).
- `components/BarraNavegacion.tsx`: el `ENLACES` de la barra principal — "Onboarding" → "Primeros
  pasos", "Networking" → "Contactos".
- `app/networking/tracker/[id]/page.tsx`: el badge de la ficha de contacto también decía
  "Networking" a secas — pasó a "Contactos" para no quedar inconsistente con el nombre nuevo del
  módulo en la barra.
- **Alcance deliberadamente acotado a lo visible:** no se tocaron las rutas (`/onboarding`,
  `/networking` siguen siendo las URLs), ni los nombres internos (`AsistenteOnboarding`,
  `EstadoOnboarding`, el paquete backend `com.proyecto.onboarding`, `NetworkingControlador`, etc.),
  ni la etiqueta "Networking" que aparece en `CATEGORIAS_TEORIA`
  (`lib/navegacion-secciones.ts`) — ahí "Networking" es el nombre de un concepto teórico de la
  bibliografía de carrera (lazos débiles de Granovetter, capital social de Bourdieu), no el nombre
  del módulo, así que renombrarlo hubiese sido un error de alcance, no una corrección.
- Se buscó con grep cualquier otra ocurrencia visible de "Onboarding"/"Networking" en JSX
  (`grep -rn ">networking<\|>Networking<\|onboarding<\|Onboarding<" src -i`) — no apareció ninguna
  otra además de las dos ya corregidas.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraNavegacion.tsx`, `app/networking/tracker/[id]/page.tsx`)
  limpios.
- No se verificó de forma visual en navegador (mismo motivo que las entradas anteriores: no hay
  Playwright ni otra herramienta de browser automation disponible en esta sesión).

**Pendiente / próximos pasos:**
- Si en algún momento se pide también renombrar las rutas o los nombres internos (no fue lo
  pedido acá), es un cambio bastante más grande: toca `src/proxy.ts`, todos los `href` a
  `/onboarding`/`/networking`, y potencialmente los paquetes del backend.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — `KEYS.md`: checklist de qué falta configurar

**Hecho:**
- Pedido puntual: un archivo `KEYS.md` en la raíz que deje claro qué keys faltan para que todo
  funcione.
- No hay ningún `.env`/`application-local.yml` en el repo (siguen sin crearse nunca — están en
  `.gitignore` a propósito) y no se pudo leer el entorno del proceso del backend que está
  corriendo ahora mismo (el classifier de permisos de Claude Code bloqueó esa acción por ser
  información sensible) — así que `KEYS.md` documenta el estado **inferido** (default vacío en
  `application.yml` + historial de `PROGRESO.md` sin ninguna entrada que diga que se cargó), no un
  chequeo directo del proceso vivo. Se deja explícito en el propio archivo, con un one-liner para
  que el usuario lo autoverifique sin exponer el valor del secreto.
- Al armarlo se encontró algo que no estaba documentado en ningún lado con esta claridad:
  **`GetOnBoardCliente` y `TorreCliente` no están implementados** (`estaDisponible()` devuelve
  `false` fijo, `buscar()` siempre vacío) — configurar `GETONBOARD_API_KEY`/`TORRE_API_KEY` hoy no
  hace nada. Tampoco existe ninguna clase cliente para `JSEARCH_RAPIDAPI_KEY` (solo está declarada
  en `PropiedadesFuentesOfertas`, sin usarla). Esto ya estaba en comentarios sueltos de cada
  cliente, pero no consolidado en un solo lugar visible.
- Conclusión que `KEYS.md` deja como resumen: la única key que hoy bloquea funcionalidad real del
  sistema es `ANTHROPIC_API_KEY` (auditor, contenido, keywords de ofertas, análisis de oferta/
  contacto, mensajes de networking). Adzuna/Jooble valen la pena configurar si se quiere más
  cobertura de ofertas, pero sus clientes están sin verificar contra la API real. DB/JWT/admin/CORS
  ya tienen default que sirve para desarrollo local.

**Verificado:**
- No aplica build/test (archivo de documentación pura). Se verificó cada afirmación técnica
  leyendo el código fuente real de cada cliente (`ofertas/fuentes/*.java`), no por inferencia.

**Pendiente / próximos pasos:**
- El usuario tiene que confirmar a mano, con el one-liner que deja `KEYS.md`, cuáles de estas
  variables están realmente seteadas en la sesión donde corre el backend — esta entrada no pudo
  confirmarlo de forma directa.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — "Primeros pasos" completo: pantalla de aviso + opción de recorrerlo para editar

**Hecho:**
- Pedido puntual: cuando el perfil de marca personal ya está completo, al entrar a "Primeros
  pasos" no arrancar directo en un formulario — avisar "perfil completado" y dar la opción de
  recorrerlo para editarlo.
- El bug real (no reportado como bug, pero era el comportamiento antes de este cambio): con un
  perfil ya completo, `pasoActual` se inicializaba en `Math.min(bloquesCompletados + 1, 5)` = 5,
  así que un usuario que volvía cae directo en el formulario en blanco-con-datos del bloque 5, sin
  ningún aviso de que el perfil ya estaba terminado ni la opción de repasar los bloques 1-4.
- `components/onboarding/AsistenteOnboarding.tsx`: se agregó `perfilYaCompleto` (deriva de
  `perfilInicial.bloquesCompletados >= 5`) y el estado `revisando`. Cuando el perfil ya está
  completo y `revisando` es `false` (el caso por defecto al entrar), se muestra la misma pantalla
  de cierre que ya existía al terminar el wizard en la sesión ("Perfil de marca personal
  completado"), ahora con dos botones: **"Revisar y editar mi perfil"** (pone `pasoActual` en 1,
  `revisando` en `true`, y arranca el recorrido completo de los 5 bloques con los datos ya
  cargados, editables) y "Continuar al auditor de perfil" (comportamiento que ya existía). Al
  bloque 1-4 y bloques con perfil incompleto no les cambió nada — la condición nueva solo aplica
  cuando `perfilYaCompleto` es `true`.
- Al terminar ese recorrido (guardar el bloque 5 de nuevo), se reusa el flujo `completado` que ya
  existía — vuelve a la misma pantalla de cierre, cerrando el ciclo sin código nuevo para eso.

**Verificado:**
- `tsc --noEmit` y `eslint` (`AsistenteOnboarding.tsx`) limpios. `curl` contra el dev server real
  confirma que `/onboarding` sigue sirviendo (307 a `/login` sin cookie, no 500).
- No se verificó de forma interactiva en navegador (mismo motivo que las entradas anteriores: no
  hay Playwright ni otra herramienta de browser automation disponible en esta sesión) — no se
  pudo confirmar visualmente el flujo completo (entrar con el perfil de `juansb2001@hotmail.com`
  ya completado desde la entrada anterior de esta bitácora, ver la pantalla de aviso, click en
  "Revisar y editar", recorrer los 5 bloques, guardar).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real el flujo completo descripto arriba, idealmente con el perfil de
  `juansb2001@hotmail.com` que ya quedó marcado como completo.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [21/08/2026] — Boceto "Ver cómo funciona" (scroll animado estilo Apple) y conexión al landing

**Hecho:**
- Pedido: un boceto al estilo apple.com/ipad para la sección "Ver cómo funciona" del landing —
  scroll que va revelando, en orden, los 5 módulos (Primeros pasos, Búsqueda de ofertas,
  Contenido, Contactos, Auditor). Se armó primero como Artifact HTML autocontenido para iterar
  rápido con el usuario, y recién al final, a pedido explícito, se portó al código real.
- **Iteración en el Artifact** (varias rondas, cada una en respuesta a feedback puntual):
  1. Primera versión: 5 capítulos con `position: sticky` en secuencia, cada uno con su propio
     acento de color (azul/teal/violeta), riel de números a la derecha, mockups con foco en
     keywords/formatos manuales.
  2. Ronda 2: se sacó el riel de números, se unificó todo a un solo acento azul (reusando colores
     reales de `.landing-hero`), y el copy de Ofertas/Contenido pasó a poner el foco en "asistido
     por IA" en vez de en la mecánica manual de elegir keywords/formato.
  3. Ronda 3 (**intento fallido**): para eliminar el gap entre capítulos, se probó apilar los 5
     capítulos como capas `position: absolute` superpuestas dentro de un único `sticky`, con un
     crossfade continuo calculado por JS. El usuario reportó "las secciones no se ven" — sin poder
     verificar el render desde acá, se revirtió a la arquitectura de la ronda 2 (5 `sticky`
     independientes en secuencia) en vez de seguir iterando a ciegas sobre algo potencialmente
     roto.
  4. Ronda 4: sobre la arquitectura de la ronda 2 (ya confirmada como funcional), se sacó el
     fade-out interno de cada capítulo — antes se desvanecía ANTES del corte real hacia el
     siguiente, dejando fondo azul vacío de por medio — dejando solo una entrada breve (8% del
     tramo) y manteniendo el resto a opacidad plena hasta que el siguiente capítulo lo tapa.
  5. Ronda 5 (esta entrada): el usuario pidió todavía menos gap y dio el visto bueno para conectar
     el boceto a la landing real. Se redujo la altura de scroll dedicada por capítulo (de
     200vh/170vh a 150vh/130vh en desktop, con menos aún en mobile vía breakpoints de Tailwind),
     lo que acorta el tramo de scroll "estático" entre la entrada de un capítulo y el corte al
     siguiente, y se subió la opacidad base del halo de fondo (antes arrancaba en 0, ahora nunca
     baja de 0.45) para que el fondo azul se sienta menos "vacío" incluso durante la entrada.
- **Port a producción:** `components/landing/ComoFunciona.tsx` (client component nuevo) — mismo
  contenido y mecanismo scroll-scrubbed que el Artifact final, reescrito con clases de Tailwind
  en vez del CSS aparte del boceto (nada de hoja de estilos nueva: todo lo que antes era CSS
  custom se expresó con utilidades de Tailwind — `sticky`, `absolute`, alturas arbitrarias
  `h-[150vh]`, `motion-reduce:` para el fallback de accesibilidad — salvo el propio degradé radial
  del halo, que sigue siendo un `style` inline porque Tailwind no tiene una utilidad para
  `radial-gradient` con `color-mix`).
  - `globals.css`: se agregaron dos tokens nuevos al `@theme`, `--color-primary-light: #3e72ae` y
    `--color-primary-deep: #0b1f3a` — son los extremos del degradé de `.landing-hero` que ya
    existían como literales sueltos ahí mismo, promovidos a tokens porque este componente nuevo
    los reusa (antes no tenían nombre). También se agregó `html { scroll-behavior: smooth }`
    (con su contraparte en `prefers-reduced-motion: reduce`) — hacía falta para que el botón
    "Ver cómo funciona" del hero, que ahora saltea a `#como-funciona` en la misma página, scrollee
    en vez de cortar de golpe.
  - `app/page.tsx`: se agregó `<ComoFunciona />` después del hero, envuelto en
    `<div id="como-funciona">`; el botón "Ver cómo funciona" (antes un `Link` roto a `/teoria`,
    aparentemente un placeholder de cuando esta sección no existía) ahora es un ancla a
    `#como-funciona` en vez de navegar a otra página.
  - **Bug real de React encontrado y corregido antes de commitear:** la primera versión portada
    registraba los refs de cada capítulo con una función factory (`registrar(indice, clave)` que
    devolvía un callback) — el linter nuevo de `eslint-config-next` (`react-hooks/refs`) lo marca
    como "Cannot access refs during render" porque no reconoce la indirección a través de una
    función nombrada como un ref callback válido. Se resolvió escribiendo los 20 callbacks de ref
    inline (`ref={(el) => { partesRef.current[i].clave = el; }}`) directo en el JSX, que sí es el
    patrón que el linter reconoce.

**Verificado:**
- `tsc --noEmit` y `eslint` (`ComoFunciona.tsx`, `app/page.tsx`) limpios.
- `curl` contra el dev server real: `/` responde 200 y el HTML servido contiene tanto el
  `id="como-funciona"` como texto real de uno de los capítulos ("La IA busca por vos..."),
  confirmando que el componente renderiza server-side sin romper nada.
- **No se verificó de forma visual/interactiva en navegador** (mismo motivo de siempre esta
  sesión: no hay Playwright ni otra herramienta de browser automation disponible) — el fiasco de
  la ronda 3 ("las secciones no se ven") es la prueba de que esta limitación es real y ya causó un
  ida y vuelta evitable. Confirmar en un navegador real antes de dar esto por terminado es más
  importante acá que en cambios anteriores de la sesión.

**Nota importante — reorganización de documentación fuera de esta sesión:**
- Durante esta tarea se detectó que `CLAUDE.md` cambió en disco (ya avisado al usuario en el turno
  anterior) y que, además, `documentacion/SPEC.md`, `documentacion/RESEARCH.md`,
  `documentacion/DISENO.md`, `documentacion/DEPLOY.md` y `CAMBIOS.md` ya no existen en el árbol de
  trabajo (`git status` los marca como `D`, borrados pero sin ningún commit todavía — siguen
  recuperables con `git checkout HEAD -- documentacion CAMBIOS.md` si hace falta).
  `documentacion/PROGRESO.md` se movió a la raíz (este mismo archivo). Nada de esto lo hizo esta
  sesión de Claude Code. Como `DISENO.md` ya no está, esta entrada usa `globals.css` directo como
  fuente de verdad para los tokens en vez de consultarlo primero (regla que sí existía en el
  `CLAUDE.md` viejo). Dado que se perdió `CAMBIOS.md`, esta entrada no tiene un ítem de backlog
  correspondiente para marcar como completado.

**Pendiente / próximos pasos:**
- Confirmar visualmente en navegador que el scroll-jacking se ve bien y fluido en la landing real
  (no solo en el Artifact) antes de considerar esto terminado.
- Confirmar con el usuario si el borrado de `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md`/
  `CAMBIOS.md` fue intencional — si no lo fue, son recuperables desde git.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- La pérdida de `CAMBIOS.md`/`DISENO.md` (sin reemplazo visible) rompe dos mecanismos que
  `CLAUDE.md` describía como no negociables en sesiones anteriores: el backlog de pedidos del
  usuario y la fuente de verdad de tokens de diseño. Señalado acá y en el mensaje al usuario para
  que decida cómo seguir.

---

## [21/08/2026] — "Ver cómo funciona" pasa a página propia; se saca el `position: sticky`

**Hecho:**
- Dos correcciones puntuales sobre la entrada anterior: (1) el botón "Ver cómo funciona" debe
  navegar a una página propia, no scrollear dentro del landing; (2) entre capítulo y capítulo
  nunca puede haber una pantalla completamente azul — tienen que estar más juntos.
- **(1) Página propia:** `app/como-funciona/page.tsx` (nueva) — header mínimo (marca + "Iniciar
  sesión") más `<ComoFunciona />`. `app/page.tsx` volvió a su única `<section>` de siempre (se
  sacó el `<ComoFunciona />` embebido, el `id="como-funciona"` y el fragment que los envolvía); el
  botón del hero pasó de `<a href="#como-funciona">` a `<Link href="/como-funciona">`. Se agregó
  `/como-funciona` a las rutas públicas de `src/proxy.ts` (mismo criterio que `/`, `/login`,
  `/registro` — accesible sin sesión, pero a diferencia de esas tres no redirige a un usuario ya
  logueado que la visite a propósito, porque no tiene sentido bloquearle contenido informativo).
- **(2) Se sacó el mecanismo de scroll-pin por completo.** Diagnóstico real del "pantalla
  completamente azul": no era (solo) el fade-out mal calculado de rondas anteriores — cada
  capítulo medía 150vh/130vh pero el contenido pineado ocupa 100vh, así que quedaban 50vh de
  scroll "sostenido" por capítulo donde nada cambiaba en pantalla; con contenido chico flotando en
  medio de un fondo oscuro grande, ese tramo se percibe como azul vacío aunque técnicamente el
  contenido siga ahí. Ya no vale la pena seguir afinando parámetros de timing sobre ese mecanismo.
  `components/landing/ComoFunciona.tsx` se reescribió: los 5 capítulos van en flujo de documento
  normal (`relative`, sin `sticky` ni alturas en `vh`), uno seguido del otro con `py-14 md:py-20`
  y un `border-t` como separador — el "gap" entre uno y otro pasa a ser, literalmente, ese
  padding, nunca más. Cada capítulo se revela una sola vez (fade + leve subida, sin volver a
  ocultarse) al entrar en viewport vía `IntersectionObserver` con `unobserve` tras revelarse —
  mismo mecanismo que ya usa `BarraLateralSeccion.tsx` para el scroll-spy de Teoría, en vez de
  inventar uno nuevo. De paso se alternó el orden texto/maqueta en los capítulos pares (Ofertas,
  Contactos) para variar el ritmo visual ahora que no hay riesgo de overlap entre capítulos.
- **Bug propio detectado antes de terminar:** al escribir las clases de Tailwind para el estado
  inicial oculto se escribió por error `transition-none` en vez de una transición real — sin eso
  el fade/subida no se hubiese visto (habría sido un salto instantáneo de opacidad). Se corrigió a
  `transition-[opacity,transform] duration-700 ease-out` antes de dar el cambio por terminado.

**Verificado:**
- `tsc --noEmit` y `eslint` (`ComoFunciona.tsx`, `app/page.tsx`, `app/como-funciona/page.tsx`,
  `src/proxy.ts`) limpios.
- `curl` contra el dev server real: `/` y `/como-funciona` responden 200; el HTML de `/` ya no
  contiene `id="como-funciona"` (confirma que se sacó el embebido) y sí contiene
  `href="/como-funciona"` en el botón; el HTML de `/como-funciona` contiene el contenido real de
  los capítulos.
- **Sigue sin verificarse de forma visual en navegador** (sin Playwright disponible esta sesión,
  igual que todas las entradas anteriores) — dado el historial reciente con este mismo componente
  (una ronda rompió el render sin que se pudiera detectar desde acá), esta es la entrada de toda
  la sesión donde más vale la pena que el usuario confirme el resultado antes de darlo por
  cerrado.

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que ya no queda ningún tramo de scroll sin contenido nuevo entre
  capítulos, y que el fade-in al hacer scroll se ve bien.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Mismo pendiente de la entrada anterior sobre `CAMBIOS.md`/`SPEC.md`/`RESEARCH.md`/`DISENO.md`/
  `DEPLOY.md` borrados sin reemplazo — sigue sin resolverse, el usuario todavía no contestó si fue
  intencional.

---

## [22/08/2026] — Sacar "Búsqueda estratégica" y "Bienestar en la búsqueda" de Teoría

**Hecho:**
- Pedido puntual: sacar esas dos categorías tanto de la barra lateral de Teoría como de la propia
  página.
- Se confirmó primero contra la base real (`select categoria, count(*) from conceptos_teoricos
  group by categoria`) que ninguna fila usa esas dos categorías — quedaban siempre como secciones
  vacías ("Todavía no hay contenido curado en esta categoría"), consistente con lo que ya
  documentaba una entrada de sesiones anteriores.
- `lib/navegacion-secciones.ts`: se sacaron las dos entradas de `CATEGORIAS_TEORIA` (de 5 a 3:
  Empleabilidad, Marca personal, Networking). Como `ENLACES_TEORIA` (barra lateral) y el agrupado
  de `app/teoria/page.tsx` ya derivaban de este mismo array (entrada del 21/08/2026, "única fuente
  de verdad"), el cambio se propaga solo a los dos lugares sin tocar ningún otro archivo. El enum
  `categoria` de la columna en Postgres no se tocó — si se cura contenido real para esas dos
  categorías más adelante, alcanza con agregarlas de nuevo acá.

**Verificado:**
- `tsc --noEmit` y `eslint` (`navegacion-secciones.ts`, `app/teoria/page.tsx`) limpios. `curl`
  contra el dev server real: `/teoria` sigue respondiendo 307 (redirect a login sin cookie, no
  500) tras el cambio.
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Ninguno funcional. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — Detalle visual en login y registro (se sentían "muy vacíos")

**Hecho:**
- Pedido: agregar algún detalle visual a `/login` y `/registro` — el fondo oscuro alrededor de la
  card quedaba vacío, sin nada más que el logo.
- Ambas páginas (`app/login/page.tsx`, `app/registro/page.tsx`) ganaron:
  - Un resplandor radial sutil detrás de la card, usando `--color-primary-light` (el token
    agregado en la entrada de ayer para `ComoFunciona.tsx`) — implementado en un `<div>` propio
    de cada página, **no** modificando la clase `.landing-hero` en sí (esa clase la comparte `/`,
    que ya tiene su propia composición y no debía cambiar).
  - Una línea de subcopy debajo del logo: en login, algo de bienvenida ("Tu perfil, tu contenido
    y tus contactos, donde los dejaste"); en registro, una frase de valor más el trío de bullets
    que resume los mismos beneficios que la página `/como-funciona` (armar la marca personal,
    buscar ofertas con IA, auditar el perfil) — le da al espacio vacío un contenido con propósito
    en vez de decoración pura.
  - Un link "Ver cómo funciona →" debajo de la card en ambas, conectando con la página nueva de
    ayer en vez de dejarla solo alcanzable desde el landing.
  - Sombra de la card más marcada (`shadow-[0_30px_60px_-20px_rgba(11,31,58,0.45)]` en vez de
    `shadow-sm`) para que se despegue más del fondo oscuro ahora que ese fondo tiene más textura.

**Verificado:**
- `tsc --noEmit` y `eslint` (`login/page.tsx`, `registro/page.tsx`) limpios. `curl` contra el dev
  server real: ambas responden 200 y el HTML servido contiene el subcopy y los bullets nuevos.
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión: sin
  Playwright disponible).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que el resplandor y los bullets se ven bien y no compiten
  visualmente con la card.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — Ajuste: logo más grande, menos texto en registro

**Hecho:**
- Dos correcciones puntuales sobre la entrada anterior: el logo "marca·personal" tenía que verse
  más grande en login y registro, y registro tenía demasiado texto.
- `login/page.tsx` y `registro/page.tsx`: el logo pasó de `text-2xl` a `text-4xl` en ambas.
- `registro/page.tsx`: se sacó el `<ul>` de 3 bullets de beneficios que se había agregado en la
  entrada anterior — quedó solo la frase corta de una línea ("Armá tu perfil de marca, buscá
  ofertas y generá contenido — todo en un solo lugar."). El link "Ver cómo funciona →" debajo de
  la card sigue ahí para quien quiera el detalle completo, así que no se perdió esa información,
  solo dejó de estar toda de una en la pantalla de registro.

**Verificado:**
- `tsc --noEmit` y `eslint` (`login/page.tsx`, `registro/page.tsx`) limpios. `curl` contra el dev
  server real: ambas responden 200, el logo aparece con `text-4xl` en el HTML servido de las dos,
  y los bullets ya no aparecen en el de registro.
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real el tamaño del logo y que registro se sienta más liviano.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — Link "Volver" al landing en login y registro

**Hecho:**
- Pedido puntual: agregar un "volver" en login y registro que lleve al landing. El logo
  "marca·personal" ya enlazaba a "/", pero no era obvio como acción de "volver" (es más un ancla
  de marca que un control de navegación) — se agregó un link explícito "← Volver" separado.
- `login/page.tsx` y `registro/page.tsx`: `<Link href="/">← Volver</Link>` en la esquina superior
  izquierda (`absolute left-4 top-4`, `sm:left-6 sm:top-6`), mismo estilo (`font-data text-xs
  uppercase tracking-wide text-white/80 hover:text-white`) que ya usa el link "Iniciar sesión →"
  del landing, para no introducir un tratamiento visual nuevo.

**Verificado:**
- `tsc --noEmit` y `eslint` (`login/page.tsx`, `registro/page.tsx`) limpios. `curl` contra el dev
  server real: ambas responden 200 y el HTML servido contiene "← Volver".
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Ninguno funcional. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — "Volver" en vez del logo en el header de /como-funciona

**Hecho:**
- Pedido puntual: en `/como-funciona`, sacar el "marca·personal" de la esquina superior izquierda
  y poner un "Volver".
- `app/como-funciona/page.tsx`: el `<Link href="/">marca·personal</Link>` del header pasó a
  `<Link href="/">← Volver</Link>`, con el mismo estilo (`font-data text-xs uppercase
  tracking-wide`) que ya usan el "← Volver" de login/registro y el "Iniciar sesión →" que queda a
  la derecha en esta misma página — los dos links del header quedan visualmente parejos.

**Verificado:**
- `tsc --noEmit` y `eslint` (`app/como-funciona/page.tsx`) limpios. `curl` contra el dev server
  real: la página responde 200, el HTML servido contiene "← Volver" y ya no contiene
  "marca·personal" en el header.
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Ninguno funcional. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — Botón/formulario "Nuevo contenido" del tracker pasa a azul

**Hecho:**
- Pedido: poner en azul "el nuevo contenido del tracker de contenido". Se investigó primero con
  un agente (no había ningún estado literal "nuevo" en `ESTADOS_CONTENIDO` — los estados son
  idea/borrador/en_revision/programado/publicado, ninguno con color por-estado, los tres trackers
  usan un único color de identidad fijo para todo). La interpretación correcta: el componente
  `FormularioNuevoItemContenido.tsx` (botón "+ Nuevo contenido" y su formulario), que hasta ahora
  usaba el morado de identidad del tracker (`bg-contenido`) igual que todo lo demás.
- `components/trackers/contenido/FormularioNuevoItemContenido.tsx`: los tres acentos morados
  (botón colapsado "+ Nuevo contenido", hover de "Cancelar", botón "Crear contenido") pasaron de
  `bg-contenido`/`hover:text-contenido` a `bg-primary`/`hover:bg-primary-dark`/`hover:text-primary`
  — el azul de marca en vez del morado de identidad del tracker. Nada más del tracker (kanban,
  agenda, ficha) se tocó — solo este componente puntual.

**Verificado:**
- `tsc --noEmit` y `eslint` (`FormularioNuevoItemContenido.tsx`) limpios. Se confirmó con grep que
  no quedó ninguna clase `bg-contenido`/`text-contenido` en el archivo. `curl` contra el dev
  server real: `/contenido/tracker` sigue respondiendo 307 (redirect a login sin cookie, no 500)
  tras el cambio.
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Ninguno funcional. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — FEATURES.md: referencia técnica de cada feature

**Hecho:**
- Pedido: un `FEATURES.md` en la raíz explicando técnicamente cada feature del sistema. Se delegó
  a un fork con instrucciones explícitas de verificar cada afirmación (endpoints, nombres de
  clase, campos) contra el código real en vez de confiar en la narrativa de este mismo archivo,
  que puede estar desactualizada respecto al código actual.
- `FEATURES.md` quedó con 11 secciones (una por feature): autenticación multi-usuario, onboarding/
  perfil de marca personal, teoría, auditor de perfil, generador de contenido (incluye YouTube +
  biblioteca de imágenes), búsqueda de ofertas, los tres trackers, contactos/networking, landing +
  cómo funciona + login/registro, notificaciones (marcado explícitamente como placeholder) y el
  cliente compartido de Claude. No se commiteó (no se pidió).
- Hallazgos que quedaron documentados en el propio archivo y señalados de vuelta: `BuscadorOfertasServicio`
  sigue listando `getonboard`/`torre` como fuentes "primarias" aunque son stubs sin implementar;
  `JSEARCH_RAPIDAPI_KEY` no tiene ningún cliente; notificaciones sigue siendo 100% placeholder;
  el campo `relacion` de contactos es texto libre sin `CHECK` en la base.

**Verificado:**
- El fork verificó cada claim leyendo el código fuente real (no solo PROGRESO.md). Spot-check
  propio posterior: se confirmó que `ContextoUsuarioActual.java` existe en `com.proyecto.auth` y
  que las migraciones `V10`/`V11` citadas existen tal cual.

**Pendiente / próximos pasos:**
- Decidir si se commitea `FEATURES.md`.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.

---

## [22/08/2026] — Tablas de los tres trackers, estilo Excel (columnas completas + edición inline)

**Hecho:**
- Pedido: que la tabla de cada tracker muestre siempre todos sus atributos como columna (incluso
  con la lista vacía) y que sea editable celda por celda, tipo Excel. Se investigó primero con un
  agente el estado real de las tres tablas, los DTOs de update del backend, y los catálogos de
  selects — antes de tocar nada.
- **Backend — dos gaps reales encontrados y cerrados** (necesarios para que TODOS los atributos
  fueran editables, no solo la mayoría):
  - `ActualizarCandidaturaSolicitud` no aceptaba `scoreCompatibilidad`/`tipoContacto`/
    `valorContacto`/`recomendacionContacto` — se agregaron los 4 campos al record y a
    `CandidaturaServicio.actualizar()`. Se verificó primero que `actualizar()` nunca recalcula
    esos campos automáticamente (a diferencia del score de Contacto) — o sea, editarlos a mano no
    se pisa solo en el próximo guardado, seguro hacerlos editables.
  - `ActualizarContactoSolicitud` no aceptaba `urlLinkedin` (antes solo se podía setear al crear
    el contacto) — se agregó el campo al record y a `ContactoServicio.actualizar()`.
  - `scoreAlineacion` de Contacto quedó deliberadamente **afuera** de lo editable — se confirmó
    que `ContactoServicio.actualizar()` llama `recalcularScore()` en cada request, así que un
    valor cargado a mano se pisaría solo; en la tabla es una columna de solo lectura.
  - Ambos DTOs son records de Java — agregar campos rompe cualquier constructor posicional
    existente. Se actualizaron los dos tests que construían estos records a mano
    (`CandidaturaServicioTest.java`, `ContactoServicioTest.java`) para que sigan compilando.
  - **Verificado con `mvn compile test-compile`** (compila limpio). No se pudo correr la suite de
    tests real: Mockito falla en este entorno con un error propio (`Could not modify all classes`)
    por incompatibilidad con el JDK 26 instalado — es una limitación preexistente del entorno, no
    algo que haya roto este cambio (falla igual en tests que no tocan nada de esto).
- **Frontend — nuevo componente compartido** `components/trackers/CeldasEditables.tsx`
  (`CeldaTexto`, `CeldaSelect`): el valor se ve como texto plano y se convierte en input/select al
  clickearlo — Enter o blur guarda (PATCH de un solo campo + `router.refresh()`, mismo patrón que
  ya usaba `TableroContenido.tsx` para mover de estado), Escape cancela. `requerido` evita guardar
  vacío en campos que el backend no acepta en blanco (empresa, puesto, nombre, título).
- `TablaCandidaturas.tsx` y `TablaContactos.tsx` se reescribieron con **todas** las columnas de su
  tipo (17 y 15 respectivamente, contando fecha de actualización y el link "Detalle" a la ficha).
  "Empresa"/"Puesto"/"Nombre" dejaron de ser el link a la ficha — ahora son celdas editables como
  cualquier otra; el acceso a la ficha completa (línea de tiempo, mensaje de reconexión IA,
  interacciones, eliminar) quedó en una columna nueva "Detalle" al final.
- `TablaContenido.tsx` **es nuevo** — no existía ninguna vista de tabla para el tracker de
  contenido (solo Agenda y Tablero). Se agregó "Tabla" como tercera opción en el `ToggleVista` de
  `app/contenido/tracker/page.tsx`.
- **Los tres `page.tsx`** (`ofertas/candidaturas`, `networking/tracker`, `contenido/tracker`) tenían
  un gate que directamente no montaba ninguna vista cuando la lista venía vacía (mostraba un
  mensaje con borde punteado en su lugar) — se reordenó la condición para que la vista **tabla**
  siempre se monte con su encabezado completo aunque haya cero filas; el mensaje de "todavía no
  cargaste nada" se dejó tal cual solo para las vistas tablero/agenda, que no fue lo que se pidió
  cambiar.

**Verificado:**
- `tsc --noEmit` y `eslint` (los 7 archivos de frontend tocados/nuevos) limpios. Un error real de
  lint (`react-hooks/set-state-in-effect`, mismo problema encontrado en sesiones anteriores) en
  `CeldasEditables.tsx` — el efecto que resembraba `borrador` desde el prop `valor` en cada render
  se sacó por completo; ahora `borrador` solo se resiembra al entrar en modo edición, que es a la
  vez más correcto y evita el patrón que el linter rechaza.
- `curl` contra el dev server real: las tres páginas de tracker responden 307 (redirect a login
  sin cookie, no 500) después del cambio.
- **No se verificó de forma visual/interactiva en navegador** — ni el guardado real de una celda,
  ni que las 17 columnas de Candidaturas se vean bien en una tabla tan ancha (mismo motivo de
  siempre esta sesión: sin Playwright disponible). Dado que es la funcionalidad más grande e
  interactiva que se tocó en toda la sesión, es la que más vale la pena confirmar a mano antes de
  darla por terminada.

**Decisiones tomadas, no pedidas explícitamente:**
- `contactoId`/`contactoNombre` (Candidaturas y Contenido) quedaron editables vía `CeldaSelect`
  con la lista de contactos que cada página ya traía para el formulario de alta — no hacía falta
  ningún fetch nuevo.
- `tags` de Contacto (un `string[]`) se edita como una sola celda de texto separada por comas,
  mismo patrón que `CampoLista` en el resto de la app, sin reusar ese componente porque está
  armado para formularios, no para celdas de tabla compactas.
- No se tocaron las Fichas (`FichaCandidatura.tsx`, etc.) — quedan como vista secundaria de
  detalle. El formulario de edición de campos que tienen adentro pasó a ser redundante con la
  tabla, pero no se sacó: no fue parte de lo pedido y recortarlo es un cambio aparte.

**Pendiente / próximos pasos:**
- Confirmar en un navegador real: que las celdas efectivamente guardan al hacer blur/Enter, que
  Escape cancela, que los selects de contacto/etapa/estado funcionan, y que las tablas anchas
  scrollean bien en horizontal sin romper el layout.
- Mockito no puede correr en este entorno (JDK 26) — si hace falta correr la suite completa de
  tests del backend en algún momento, hay que bajar la versión de JDK usada o esperar una versión
  de Mockito compatible.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre si el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores) fue intencional.

---

## [22/08/2026] — La barra lateral de sección puede ocultarse

**Hecho:**
- Pedido: que la barra lateral de cada sección (`BarraLateralSeccion.tsx`, usada por perfil,
  contactos, teoría, ofertas, contenido) pueda ocultarse — motivado en parte por las tablas estilo
  Excel de la entrada anterior, bastante anchas y compitiendo por el mismo espacio horizontal.
- `components/BarraLateralSeccion.tsx`: se agregó un botón toggle («/») dentro del propio `<nav>`
  (visible en mobile y desktop, no solo desktop) y una rama de render alternativa cuando está
  oculta: en vez del `<aside>` completo, queda un botón chico "Mostrar barra lateral" en el mismo
  lugar, así nunca se pierde la forma de volver a mostrarla.
- La preferencia se guarda en `localStorage` bajo una sola clave global (`barra-lateral-oculta`),
  no por sección — es una preferencia de "cómo quiero ver la app", no un dato de negocio, y como
  el componente se remonta en cada navegación entre páginas (no vive en un layout compartido),
  sin persistencia la barra volvería a aparecer todo el tiempo.
- El `useState` de `oculta` arranca en `false` y se sincroniza desde `localStorage` recién en un
  `useEffect` al montar (no con un initializer de `useState`) — a propósito, para que el
  server-render (que no tiene acceso a `localStorage`) siempre coincida con el primer render del
  cliente y no haya mismatch de hidratación. El linter (`react-hooks/set-state-in-effect`, mismo
  que ya apareció varias veces esta sesión) lo marca igual porque no reconoce este caso como
  "legítimo" por default — se dejó un `eslint-disable-next-line` puntual con el comentario de por
  qué, en vez de retorcer el código para evitarlo.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraLateralSeccion.tsx`) limpios. `curl` contra el dev server real:
  `/perfil`, `/networking/tracker`, `/teoria`, `/ofertas`, `/contenido` (las cinco secciones que
  usan este componente) siguen respondiendo 307 (redirect a login sin cookie, no 500).
- No se verificó de forma visual/interactiva en navegador — ni que el toggle oculte/muestre
  correctamente, ni que la preferencia persista al navegar a una sub-página, ni el flash breve
  esperado en el primer render si la preferencia guardada es "oculta" (inherente a sincronizar
  después del mount, no algo roto).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real: click en «/» oculta/muestra la barra, la preferencia persiste
  al navegar entre `/contenido` y `/contenido/tracker` (misma sección, dos páginas), y en mobile
  el botón queda usable dentro de la fila horizontal de scroll.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — Icono del toggle de la barra lateral, más descriptivo

**Hecho:**
- Corrección puntual: el botón «/» de la entrada anterior "no era descriptivo".
- `components/BarraLateralSeccion.tsx`: se agregó `IconoBarraLateral` (SVG inline, un panel con
  una línea vertical) — el mismo símbolo que usan VS Code/Notion/GitHub para "mostrar/ocultar
  barra lateral", mucho más reconocible que un simple `«`/`»`. Los dos estados del botón ahora
  muestran ícono **+ texto** siempre visible ("Ocultar secciones" / "Mostrar secciones"), no solo
  un símbolo con `aria-label` — así queda claro incluso para quien no reconozca el ícono a la
  primera. En desktop el botón ocupa el ancho completo de la columna (`lg:w-full`), como el resto
  de los links de la barra.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraLateralSeccion.tsx`) limpios. `curl` contra el dev server real:
  las cinco páginas que usan este componente siguen respondiendo 307 (no 500).
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que el ícono se ve bien y el texto no rompe el layout en mobile
  (fila horizontal con scroll).
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — Toggle de la barra lateral: se saca el texto, queda solo el ícono

**Hecho:**
- Corrección puntual sobre la entrada anterior: mismo botón/ícono, sin el texto "Ocultar
  secciones"/"Mostrar secciones" al lado.
- `components/BarraLateralSeccion.tsx`: los dos botones pasaron de pastilla (ícono + texto,
  `lg:w-full`) a botón cuadrado solo-ícono (`p-2`, sin texto). La descripción para lectores de
  pantalla se movió a `aria-label`/`title` (visible como tooltip nativo al hacer hover), en vez de
  texto siempre visible en pantalla.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraLateralSeccion.tsx`) limpios. `curl` contra el dev server real:
  las cinco páginas que usan este componente siguen respondiendo 307 (no 500).
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que el botón solo-ícono se ve bien alineado en desktop y mobile.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — Línea divisoria fina + ícono de ocultar a la izquierda

**Hecho:**
- Dos correcciones puntuales: (1) una línea divisoria muy fina entre la barra lateral y el resto
  del contenido; (2) el ícono de ocultar, cuando la barra está abierta, tiene que estar a la
  izquierda (antes quedaba alineado a la derecha de la columna).
- `components/BarraLateralSeccion.tsx`: `<aside>` sumó `lg:border-r lg:border-border` — un borde
  de 1px con el mismo gris clave que ya se usa para bordes de card en toda la app (`--color-border`),
  nada de un color nuevo. No hizo falta agregar padding ni altura manual: el contenedor flex padre
  (`app/*/page.tsx`, `flex lg:flex-row`) ya estira el `<aside>` al alto del hermano más alto por
  `align-items: stretch` (default de flex, sin ninguna clase explícita) — así que la línea corre
  todo el alto visible del contenido, no solo el alto de los links. En el estado colapsado
  (`<div>`, no `<aside>`) no se agregó el borde a propósito: sin barra visible no hay nada que
  dividir.
- El botón de ocultar pasó de `lg:self-end` a `lg:self-start` — mismo `flex-col` de la barra, así
  que este único cambio ya lo deja pegado a la izquierda de la columna en vez de la derecha.

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraLateralSeccion.tsx`) limpios. `curl` contra el dev server real:
  las cinco páginas que usan este componente siguen respondiendo 307 (no 500).
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión) — en
  particular, no se pudo confirmar que la línea efectivamente llegue a correr todo el alto en una
  página con contenido más largo que la barra lateral (el razonamiento de `align-items: stretch`
  es correcto en teoría, pero vale la pena confirmarlo a simple vista).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real: la línea corre todo el alto visible, y el ícono queda pegado a
  la izquierda de la columna.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — Tabla de contactos expandible a pantalla completa

**Hecho:**
- Pedido: que la tabla de contactos sea "expandible" — con 15 columnas, el `max-w-5xl` de
  `app/networking/tracker/page.tsx` la deja scrolleando horizontal aunque la pantalla sea ancha.
- `components/trackers/contactos/TablaContactos.tsx`: se agregó un botón (ícono de "expandir"/
  "contraer", mismo estilo de SVG inline que el resto de los íconos nuevos de esta sesión) que
  alterna un estado `expandida`. Al expandir, el contenedor de la tabla pasa de `space-y-3` normal
  a `fixed inset-0 z-40 overflow-auto bg-canvas p-6` — se sale del flujo con `position: fixed` y
  ocupa todo el viewport, sin depender de (ni tener que tocar) ningún ancho máximo del layout
  padre. Deliberadamente no se tocó el `max-w-5xl` de la página: afecta también al título y a los
  filtros, y ese mismo patrón de layout lo comparten las otras páginas de tracker.
  - Escape contrae la tabla (listener en un `useEffect` que solo se registra mientras
    `expandida` es `true`).
  - Mientras está expandida se bloquea el scroll del `<body>` (`document.body.style.overflow =
    "hidden"`, restaurado al contraer) para no tener dos scrolls superpuestos.
  - Al ser `fixed inset-0`, la tabla expandida tapa también la barra de navegación principal — es
    el comportamiento esperado de un "pantalla completa" (como maximizar un video), y el propio
    botón de contraer (más Escape) siguen visibles adentro para volver atrás.
- Solo se tocó la tabla de **contactos**, tal como se pidió — candidaturas y contenido quedan
  igual que en la entrada anterior (con scroll horizontal dentro de su `max-w`, sin este toggle).

**Verificado:**
- `tsc --noEmit` y `eslint` (`TablaContactos.tsx`) limpios. `curl` contra el dev server real:
  `/networking/tracker` sigue respondiendo 307 (no 500).
- No se verificó de forma visual/interactiva en navegador — ni que el toggle efectivamente
  expanda/contraiga, ni que Escape funcione, ni que el bloqueo de scroll del body se libere bien
  al contraer.

**Pendiente / próximos pasos:**
- Confirmar en un navegador real: expandir/contraer con el botón y con Escape, y que no queda el
  scroll del body bloqueado si se navega a otra página mientras está expandida (el cleanup del
  efecto debería cubrir ese caso, pero vale la pena confirmarlo).
- Si el usuario pide lo mismo para candidaturas/contenido, el patrón ya está armado — es
  prácticamente copiar el mismo bloque de estado + botón + wrapper condicional.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — Margen entre los links de la barra lateral y la línea divisoria

**Hecho:**
- Corrección puntual sobre la línea divisoria de dos entradas atrás: los links quedaban pegados
  directo contra la línea, sin nada de aire.
- `components/BarraLateralSeccion.tsx`: `<aside>` pasó de `lg:w-52` a `lg:w-56 lg:pr-4` — se
  agrandó el ancho total 1rem y ese mismo 1rem se usa como `padding-right`, así el ancho real de
  los links queda igual que antes (los links no se angostan) pero ahora hay separación visible
  entre el final de la columna y la línea (`border-r`).

**Verificado:**
- `tsc --noEmit` y `eslint` (`BarraLateralSeccion.tsx`) limpios. `curl` contra el dev server real:
  las cinco páginas que usan este componente siguen respondiendo 307 (no 500).
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que el margen se ve bien y no rompe el ancho de los links en
  ninguna sección.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — "Imágenes de ejemplo" fuera de la sidebar de Contenido; "Tracker" → "Seguimiento"

**Hecho:**
- Dos pedidos puntuales: (1) sacar "Imágenes de ejemplo" de la barra lateral de Contenido; (2)
  renombrar todo lo que se llame "Tracker" a "Seguimiento".
- `lib/navegacion-secciones.ts`: se sacó la entrada `/contenido/imagenes-ejemplo` de
  `ENLACES_CONTENIDO` — la página (`app/contenido/imagenes-ejemplo/page.tsx`) sigue existiendo y
  funcionando igual, solo dejó de estar linkeada desde la barra lateral (no hay ningún otro lugar
  de la app que la referencie, confirmado con grep, así que queda accesible solo por URL directa).
- Se hizo un barrido con grep de todo "Tracker"/"tracker" visible en el frontend antes de tocar
  nada, para no dejar ninguno afuera ni tocar de más. Cuatro lugares tenían el texto visible al
  usuario:
  - `ENLACES_CONTENIDO` y `ENLACES_NETWORKING` (`lib/navegacion-secciones.ts`): el ítem de la
    barra lateral "Tracker" → "Seguimiento" en las dos.
  - Los tres `<h1>` de las páginas de tracker: "Tracker de contactos" → "Seguimiento de
    contactos" (`app/networking/tracker/page.tsx`), "Tracker de candidaturas laborales" →
    "Seguimiento de candidaturas laborales" (`app/ofertas/candidaturas/page.tsx`), "Tracker de
    contenido" → "Seguimiento de contenido" (`app/contenido/tracker/page.tsx`).
  - **No se tocaron** las rutas (`/contenido/tracker`, `/networking/tracker` siguen siendo las
    URLs), los nombres de componentes/carpetas (`components/trackers/...`), ni los comentarios de
    código ("Tracker 1 — Contactos", etc. en `lib/tipos.ts`) — mismo criterio que la entrada de
    "Onboarding" → "Primeros pasos": el pedido es sobre el nombre visible, no sobre la
    arquitectura interna.

**Verificado:**
- `tsc --noEmit` y `eslint` (los 4 archivos tocados) limpios. Grep de cierre confirmó que no
  quedó ningún "tracker" visible para el usuario, solo referencias internas (imports, rutas de
  API, nombres de carpeta).
- `curl` contra el dev server real: `/contenido`, `/contenido/tracker`, `/networking/tracker`,
  `/ofertas/candidaturas` y `/contenido/imagenes-ejemplo` (para confirmar que la página huérfana
  sigue sirviendo) responden 307 (no 500).
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión).

**Pendiente / próximos pasos:**
- Ninguno funcional. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [22/08/2026] — Bug real: la primera opción del selector de vista nunca se pintaba activa

**Hecho:**
- Reporte del usuario: en los selectores de formato de visualización de los trackers (Tablero/
  Tabla, o Agenda/Tablero/Tabla en Contenido), la primera opción nunca aparecía pintada de azul al
  estar seleccionada.
- Causa real encontrada en `components/trackers/ToggleVista.tsx`: la primera opción de cada
  tracker usa `valor: ""` (sin query param — es la vista por default, para que la URL quede limpia
  en el caso más común), pero cada página normaliza `vistaActual` a un string **no vacío** incluso
  para ese caso (`vista === "tabla" ? "tabla" : "tablero"`, o `"agenda"` en Contenido). El
  componente comparaba `vistaActual === op.valor` a secas — `"tablero" !== ""` nunca daba `true`,
  así que esa primera opción jamás se pintaba activa aunque fuera la vista realmente activa.
- Se corrigió tratando la opción de `valor: ""` como "la que está activa cuando ninguna otra
  opción con valor real coincide" — el componente no necesita saber cuál es el string normalizado
  exacto de cada página (`"tablero"` vs `"agenda"`), así que la corrección es un solo cambio en
  `ToggleVista.tsx` que arregla los tres trackers a la vez, sin tocar ningún `page.tsx`.

**Verificado:**
- `tsc --noEmit` y `eslint` (`ToggleVista.tsx`) limpios.
- Se extrajo la lógica de "cuál queda activa" a un script de Node suelto y se corrió contra los 5
  escenarios reales de la app (Tablero/Tabla por default "tablero" en candidaturas y contactos;
  Agenda/Tablero/Tabla por default "agenda" en contenido) — en los 5 casos queda exactamente una
  opción activa, y siempre la correcta.
- `curl` contra el dev server real: las tres páginas de tracker siguen respondiendo 307 (no 500).
- No se verificó de forma visual en navegador (mismo motivo de siempre esta sesión) — la
  verificación lógica de arriba da confianza alta, pero vale la pena confirmar el color a simple
  vista.

**Pendiente / próximos pasos:**
- Confirmar en un navegador real que "Tablero" (candidaturas/contactos) y "Agenda" (contenido)
  aparecen pintados en azul cuando son la vista activa.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [25/08/2026] — Reorganización del backend: cada módulo dividido en controlador/servicio/excepcion/dto/modelo/repositorio

**Hecho:**
- Pedido: que cada módulo del backend (`auditor`, `auth`, `claude`, `common`, `contenido`, `ofertas`,
  `onboarding`, `teoria`, `trackers/candidaturas`, `trackers/contactos`, `trackers/contenido`) quede
  subdividido en subpaquetes por capa en vez de tener todas las clases sueltas al nivel del módulo.
- Taxonomía aplicada de forma consistente en los 10 módulos (81 clases de `main` + 18 de `test`
  movidas, más los imports/paquetes reescritos en todo el árbol):
  - `controlador/` — `@RestController`.
  - `servicio/` — `@Service` y también las clases-helper package-private que solo usa ESE
    servicio (p. ej. `HashBusqueda`/`ScoreCompatibilidadOferta` con `BuscadorOfertasServicio`,
    `ReglasPlataforma` con `AuditorServicio`, `SelectorEjemplos`/`SelectorImagenesEjemplo` con
    `ContenidoServicio`, `CalculadoraScoreAlineacion`/`ImportadorConnectionsCsv` con
    `ContactoServicio`) — se movieron junto a su único consumidor para no tener que hacerlas
    públicas ni tocar su visibilidad original.
  - `excepcion/` — excepciones de negocio (`extends RuntimeException`).
  - `dto/` — ya existía en todos los módulos, no se tocó.
  - `modelo/` — entidades `@Entity` y un par de value objects de dominio no persistidos que viven
    junto a ellas (`ArchivoImagen`, `CatalogoFormatos` en `contenido`).
  - `repositorio/` — interfaces Spring Data.
  - Extras puntuales solo donde tenía sentido: `auth/seguridad/` para `JwtFiltroAutenticacion`
    (un `Filter` de Spring Security, capa distinta a controlador/servicio) y `claude/cliente/`
    para `AnthropicCliente` (cliente HTTP a una API externa, mismo criterio que
    `ofertas/fuentes/*Cliente`).
  - **Deliberadamente sin tocar:** `config/` (ya es un módulo de una sola capa, subdividirlo no
    aporta nada), y las subcarpetas `ofertas/fuentes/` y `contenido/youtube/` — ya son paquetes
    cohesivos por feature (implementaciones de una interfaz / un sub-feature autocontenido), meterle
    otra capa de subdivisión encima las hacía más difíciles de leer, no más claras.
- Mecánica del movimiento: script Python con el mapeo completo archivo-viejo → archivo-nuevo,
  `git mv` uno por uno (para conservar historia), reescritura de la línea `package` de cada archivo
  movido, y reescritura de todos los `import` explícitos del árbol completo (`main` + `test`) que
  apuntaban a una clase movida. Sobre eso, un segundo script itera `mvn clean compile` /
  `clean test-compile`, parsea los errores reales del compilador ("cannot find symbol", "package X
  does not exist") y agrega el `import` que falta — así solo se agregan imports donde el compilador
  confirma que hacen falta (evita imports de más).
- Bugs propios encontrados y corregidos en el camino (no eran del código, eran de la reorganización):
  - Dos imports de clase anidada (`AnthropicCliente.ImagenAdjunta`, `ImportadorConnectionsCsv.ContactoCsv`)
    que el regex de reescritura de imports no pescó por tener algo después del nombre de la clase
    movida antes del `;`.
  - `BuscadorOfertasServicio` (y su método `buscar(...)`) eran package-private porque antes vivían
    en el mismo paquete que `OfertasControlador` — al separarlos en `servicio/` y `controlador/`
    hubo que hacerlos `public` (único caso real de este tipo en los 10 módulos).
  - Una referencia totalmente calificada a mano (`com.proyecto.auth.UsuarioDetailsServicio` dentro
    de `SeguridadConfig`, no un `import`) que tampoco pescaba el regex de imports.
  - Un par de `{@link ClaseVieja}` en Javadoc que quedaron apuntando a una clase que cambió de
    subpaquete — no rompen compilación pero se corrigieron para que el Javadoc siga siendo correcto.
  - `application.yml`: un comentario que mencionaba `com.proyecto.auth.BootstrapUsuarioAdmin` se
    actualizó a la ruta nueva (`auth.servicio.BootstrapUsuarioAdmin`).
- Encontrado en el camino (no reorganización, entorno): `mvn` en esta máquina resuelve un
  `JAVA_HOME` que apunta a un JDK 26 recién instalado por Homebrew (el genérico `openjdk`), mientras
  que el proyecto pide Java 21 (`pom.xml`) y el `java` del PATH normal sí es el 21
  (`openjdk@21`). Bajo JDK 26, Lombok no generaba los getters/setters de las entidades en un build
  realmente limpio (`mvn clean compile`) — silenciosamente, sin error de Lombok, solo con
  "cannot find symbol" en quien usara esos getters/setters. Esto **no lo causó esta reorganización**:
  se confirmó corriendo `mvn clean compile` contra el código pre-reorganización (`git stash`) y
  falló igual. Estaba enmascarado hasta ahora porque nadie corría `mvn clean` — el `target/classes`
  viejo (compilado alguna vez con el JDK correcto) quedaba dando falsos positivos en compilaciones
  incrementales. **Para compilar este backend en esta máquina hay que exportar
  `JAVA_HOME=/opt/homebrew/opt/openjdk@21` antes de correr `mvn`** — no se tocó nada de
  configuración global (`~/.mavenrc`, símlinks de Homebrew, etc.), quedó como exportación manual.

**Verificado:**
- `mvn clean compile` y `mvn clean test-compile` limpios (con `JAVA_HOME` al JDK 21) tras la
  reorganización completa.
- `mvn clean test`: 94 tests, 93 pasan. El único que falla
  (`BuscadorOfertasServicioTest.buscar_conMasDeDiezOfertasCombinadas_capaAlTopeAntesDeCachear`,
  espera 10 y ahora devuelve 15) es **preexistente y no relacionado** — el código de
  `BuscadorOfertasServicio` ya traía, de una sesión anterior sin commitear, el tope subido de 10 a
  40 (`MAXIMO_OFERTAS_POR_BUSQUEDA`, con un comentario explícito sobre por qué), pero el test nunca
  se actualizó para reflejarlo. No se tocó ni el código ni el test — está fuera del alcance de este
  pedido (reorganizar paquetes, no arreglar tests), pero queda anotado para no perderlo de vista.
- Se revisaron a mano las clases "ambiguas" (no obviamente controlador/servicio/entidad) antes de
  decidir dónde iban, para no adivinar: anotaciones (`@Service`, `@Entity`, `@RestController`,
  `@Repository`), y sobre todo un grep de "quién usa esto" para las clases package-private, porque
  varias tenían tests same-package (`HashBusquedaTest`, etc.) que exigían no romper esa visibilidad.
- Grep final sobre todo `src/main` + `src/test` confirmando cero referencias colgantes (imports,
  código, o comentarios) a las rutas de paquete viejas.
- Frontend: no se tocó nada, el pedido era solo sobre el backend.

**Pendiente / próximos pasos:**
- Backend no se dejó corriendo (no hubo levante de servidor esta sesión, solo compilación y tests
  vía Maven). Antes de levantarlo, recordar `export JAVA_HOME=/opt/homebrew/opt/openjdk@21`.
- El test desactualizado de `BuscadorOfertasServicioTest` (ver arriba) sigue ahí, esperando que
  alguien decida si el test estaba mal o si el tope de 40 fue un cambio no intencional.
- Ninguno de los cambios de esta sesión está commiteado — junto con el resto del `git status` que
  ya venía sucio de la sesión anterior (varios `M` en `frontend/` y otros archivos de `backend/`
  sin relación con esta reorganización, preexistentes al empezar).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [25/08/2026] — Módulo nuevo "Empresas": research automático con Claude (web search) + CRM básico

**Hecho:**
Módulo completo de punta a punta, a partir de un prompt del usuario con el spec detallado (modelo
de datos, research con Claude, endpoints, y 3 pantallas de frontend). Implementado en el orden que
pidió el propio prompt, confirmando con el usuario después del paso 1 y después dado el visto
bueno ("segui hasta el final") para el resto sin cortes.

- **Backend — modelo de datos** (`com.proyecto.empresas`, paquete nuevo, misma taxonomía
  modelo/repositorio/servicio/controlador/dto/excepcion que el resto del backend desde la
  reorganización del 25/08): migración `V14__crear_tablas_empresas.sql` (`empresas`,
  `empresas_contactos`, `empresas_interacciones`, `empresas_research_snapshots`, todas con
  `usuario_id`). Entidades `Empresa`, `ContactoEmpresa`, `InteraccionEmpresa` (enum
  `TipoInteraccionEmpresa`: LLAMADA/EMAIL/REUNION/NOTA), `ResearchSnapshot`.
- **Backend — CRUD** (`EmpresaServicio`/`EmpresaControlador`): `POST/GET/PUT /api/empresas`,
  `GET /api/empresas/{id}` (detalle con contactos+interacciones+noticias del último research),
  `POST /api/empresas/{id}/contactos`, `POST/GET /api/empresas/{id}/interacciones`. Listado con
  paginación real (`Pageable`) — primera vez que se usa en el proyecto (el resto de los trackers
  devuelve `List` sin paginar); se envuelve en un DTO propio `PaginaRespuesta<T>` en vez de
  serializar `Page<T>` de Spring directo, para no acoplar el contrato JSON a los campos internos
  de Spring Data.
- **Backend — research con Claude** (`AnthropicCliente.generarJsonConBusquedaWeb`, nuevo método):
  se extendió el cliente existente (que hasta ahora solo hacía `POST /v1/messages` sin tools) con
  la tool server-side de búsqueda web (`web_search_20260209`, la variante con dynamic filtering —
  `claude-sonnet-5`, el modelo configurado, la soporta). A diferencia del modo JSON normal, acá la
  respuesta trae bloques intercalados (`server_tool_use`, `web_search_tool_result`, `text`) — se
  concatenan todos los bloques de texto y se recolectan las fuentes (`url`/`title`) de los
  resultados de búsqueda. También se endureció `extraerJson` (antes solo sacaba el wrapper
  ```json ... ```) para buscar el primer `{` y extraer el bloque balanceado respetando llaves
  dentro de strings — necesario porque con búsqueda web Claude es más propenso a agregar texto
  alrededor del JSON pese a que el prompt se lo prohíbe explícitamente.
  - `EmpresaResearchEjecutor` (bean separado de `EmpresaResearchService` a propósito: `@Async`
    solo funciona a través del proxy de Spring, así que el método async no puede vivir en la
    misma clase que lo invoca) tiene el prompt de sistema con el schema exacto del research y la
    regla anti-alucinación remarcada como "la más importante de esta tarea" (criterio de
    aceptación no negociable del prompt del usuario).
  - Job asíncrono en memoria (`ResearchJobRegistro`, `ConcurrentHashMap`) — decisión explícita
    (el prompt daba a elegir entre tabla o en memoria): el job es un estado transitorio de
    segundos, no necesita sobrevivir un restart; lo que sí persiste para trazabilidad es el
    `ResearchSnapshot`. `usuarioId` se resuelve SINCRÓNICAMENTE en `EmpresaResearchService` antes
    de disparar el `@Async` — el `SecurityContext` de la request no se propaga solo al thread del
    executor.
  - **Decisión de diseño no resuelta explícitamente por el prompt**: el research de una empresa
    nueva se dispara antes de que exista la fila en `empresas` (se confirma/edita y recién ahí se
    guarda). `ResearchSnapshot.empresa` es nullable por eso, con `usuarioId` propio para aislar
    por usuario mientras está "huérfano" — se linkea a la empresa recién creada pasando
    `researchSnapshotId` en `POST /api/empresas` (o directo si es un refresco sobre una empresa
    existente).
  - Endpoints: `POST /api/empresas/research` (dispara, devuelve `jobId` en `PENDING` casi al
    instante), `GET /api/empresas/research/{jobId}` (poll), `POST /api/empresas/{id}/research`
    (refresco de una empresa existente — nunca pisa los campos solos, ver frontend).
  - `AsyncConfig` (`@EnableAsync`, sin executor propio — usa el `applicationTaskExecutor` que
    Spring Boot ya autoconfigura).
- **Frontend — pantalla 1** (`/empresas/nueva`, `FormularioNuevaEmpresa`): toggle "Investigar con
  IA" / "Cargar a mano". El modo IA hace polling cada 2.5s a `GET .../research/{jobId}`; al
  completar muestra el formulario editable pre-completado con badge de confianza por campo
  (`BadgeConfianza`: verde "alta", amarillo "media", gris "sin dato — completalo vos" cuando
  Claude no encontró nada) y la fuente (URL) debajo de cada campo, más noticias recientes y
  contactos sugeridos (informativo, no se crean solos). "Guardar empresa" manda
  `researchSnapshotId` para el link. Si el job termina en `ERROR`, banner rojo con el mensaje real
  del backend + "Volver a intentar" (nunca un estado vacío silencioso).
- **Frontend — pantalla 2** (`/empresas`): listado con búsqueda (`BuscadorEmpresas`, actualiza el
  query param `busqueda`) y paginación (`PaginacionEmpresas`) vía server component + `searchParams`
  (mismo patrón que los trackers existentes, sin proxy para el GET).
- **Frontend — pantalla 3** (`/empresas/{id}`): `SeccionDatosGenerales` (editable + "Actualizar
  research" — el refresco NUNCA pisa los campos solo: muestra el resultado nuevo con badges y un
  botón aparte "Aplicar valores encontrados a los campos", el usuario todavía tiene que apretar
  "Guardar cambios" para persistir — mismo principio de confirmación que el alta), `SeccionNoticias`,
  `SeccionContactos`, `SeccionInteracciones` (timeline, ya viene ordenado desc del backend).
  Los 9 campos editables y sus mappers (`camposDesdeEmpresa`, `aplicarValoresResearch`,
  `campoAActualizarDatos`) se compartieron en `components/empresas/camposEmpresa.ts` entre el
  alta y el detalle para no duplicar la lista de campos en dos archivos.
- Nav: `ENLACES_EMPRESAS` en `navegacion-secciones.ts` (sidebar de sección) + entrada "Empresas"
  en la barra superior (`BarraNavegacion.tsx`), entre "Contactos" y "Auditor de perfil".

**Bugs propios encontrados y corregidos durante la verificación (no eran parte del pedido, pero
rompían el módulo):**
- `EmpresaServicio.crear` tenía `@Transactional` (único uso en todo el backend — el resto de los
  servicios no lo usa) — con eso el `INSERT` no flusheaba antes de armar la respuesta, así que
  `creadoEn`/`actualizadoEn` volvían `null` en la respuesta de `POST /api/empresas`. Se sacó el
  `@Transactional`, mismo criterio que el resto del código.
- `Empresa` tenía colecciones `@OneToMany` (`contactos`, `interacciones`, `researchSnapshots`)
  para armar el detalle — con `open-in-view: false` (ya configurado) y sin `@Transactional` en
  ningún servicio, leerlas fuera de la sesión tiraba `LazyInitializationException` → 500 en
  `GET /api/empresas/{id}`. Se sacaron las tres colecciones de la entidad (el borrado en cascada
  ya lo resuelve el `on delete cascade` de la migración, no dependía de JPA) y `EmpresaServicio`
  arma el detalle consultando `ContactoEmpresaRepository`/`InteraccionEmpresaRepository` directo,
  mismo patrón que ya usaba `ContactoServicio.obtenerInteracciones`.
- Faltaba exponer las noticias del último research en el detalle (pedido explícito del prompt,
  "Sección de noticias recientes (si el research las trajo)") — se agregó `noticiasRecientes` a
  `EmpresaDetalleRespuesta`, parseando el `datosJson` del snapshot más reciente de la empresa.

**Verificado:**
- Backend: `mvn clean compile` y `mvn clean test` limpios (94 tests, el único que falla —
  `BuscadorOfertasServicioTest`— es preexistente y sin relación, documentado en la entrada del
  25/08 anterior). Migración V14 aplicada contra Postgres real sin error, Hibernate validó las 4
  entidades nuevas contra el esquema.
- Backend end-to-end con `curl` real (login/registro, JWT real): crear empresa, listar, detalle,
  actualizar, agregar contacto, agregar interacción (con y sin contacto, `responsable` con default
  al email del usuario actual), listar interacciones (orden cronológico correcto), iniciar
  research (`PENDING` → `ERROR` real por falta de `ANTHROPIC_API_KEY` en este entorno, con mensaje
  claro — no hay forma de probar un research exitoso real sin la key), job inexistente (404),
  refresco de research sobre empresa existente.
- Frontend: `npx tsc --noEmit`, `eslint` y `npm run build` (producción) limpios — sin conflictos de
  rutas entre `/api/empresas/[id]` y `/api/empresas/research` (Next.js prioriza el segmento
  literal, igual que Spring).
- **Frontend en navegador real** (Playwright headless, sin `chromium-cli` disponible en este
  entorno — se armó un driver puntual con `playwright` directo, ya estaba en `node_modules`):
  registro → alta manual de empresa → redirección al detalle → research con IA → error real por
  falta de API key con banner claro y "Volver a intentar" que recupera el formulario → listado
  (la empresa aparece) → búsqueda por razón social (filtra bien) → click en la fila navega al
  detalle → agregar contacto → agregar interacción referenciando ese contacto (aparece con el tipo,
  fecha y nombre del contacto correctos) → "Actualizar research" también falla con el mismo error
  claro sin romper la página. Cero errores de consola/hidratación en todo el flujo. Screenshots
  guardados en el scratchpad del job (no versionados).
  - En el camino, la primera corrida encontró el bug real de `open-in-view`/`@Transactional` de
    arriba (pantalla de error genérica de Next.js al entrar al detalle) — confirmado con los logs
    del backend, corregido, y reverificado con una corrida limpia.

**Decisiones técnicas tomadas (no explicitadas en el prompt del usuario):**
- Nombres `ContactoEmpresa`/`InteraccionEmpresa` (no `Contacto`/`Interaccion` a secas) para no
  chocar conceptualmente con `trackers.contactos.modelo.Contacto`/`InteraccionContacto` — son
  conceptos distintos (red de networking personal vs. contacto puntual de una empresa del CRM).
- `AnthropicCliente` se extendió en el lugar (no se armó un cliente HTTP nuevo ni se migró al SDK
  oficial de Anthropic) para no romper la consistencia arquitectónica ya documentada en su propio
  Javadoc (RestClient síncrono, llamada exclusiva desde el backend).
- Tope de 5 búsquedas web por research (`MAX_BUSQUEDAS_WEB` en `EmpresaResearchEjecutor`) — cota
  de costo/latencia razonable, no pedida explícitamente pero necesaria para no dejar la tool sin
  límite.

**Pendiente / próximos pasos:**
- **Nunca se probó un research exitoso real contra la API de Claude** — este entorno no tiene
  `ANTHROPIC_API_KEY` configurada. Antes de dar el módulo por completo en producción, correrlo una
  vez con la key real y confirmar que el JSON que devuelve Claude matchea el schema esperado
  (`DatosResearchEmpresa`) y que las fuentes se extraen bien de los bloques `web_search_tool_result`.
- No hay endpoints de borrado (`DELETE`) para empresa/contacto/interacción — el prompt no los pedía
  explícitamente y no se agregaron para no salirse del alcance pedido.
- Quedaron usuarios y empresas de prueba (`browser-test-*@ejemplo.com`, `test-empresas@ejemplo.com`)
  en la base de datos local de desarrollo del verificado end-to-end — no se limpiaron, mismo
  criterio que otras sesiones cuando queda corriendo el entorno de desarrollo.
- Backend y frontend quedaron corriendo al cierre de la sesión (recordar
  `export JAVA_HOME=/opt/homebrew/opt/openjdk@21` para levantar el backend en esta máquina).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [26/08/2026] — La UI logueada pasa a compartir el azul del landing ("Azul Trayectoria" en toda la app)

**Hecho:**
Pedido del usuario: que el fondo de la app ya logueada sea azul, como los fondos del landing
("/", `/login`, `/registro`) — antes la app logueada era un fondo gris claro (`--color-canvas`) y
solo esas tres pantallas previas al login usaban el degradé oscuro.

- Patrón elegido: "shell azul + contenido blanco flotando arriba" (como la mayoría de los
  dashboards modernos) en vez de reescribir el color de texto de toda la app — casi todo el
  contenido real ya vive dentro de cards `bg-white`, así que alcanza con cambiar el fondo del
  `body` y el texto que queda directo sobre él (títulos de página, nav, sidebar).
- `globals.css`: el `body` pasa a tener el mismo degradé que `.landing-hero` (mismos 4 stops:
  `#0b1f3a → --color-primary-dark → --color-primary → #3e72ae`), con
  `background-attachment: fixed`. Dos tokens nuevos, `--color-shell-ink`/`--color-shell-muted`,
  para el texto claro que va directo sobre el degradé (nunca para texto dentro de una card blanca,
  que sigue usando `--color-ink`/`--color-slate` de siempre).
- `layout.tsx`: se sacó `bg-canvas` del `className` del `<body>` — estaba pisando por
  especificidad de clase la regla nueva de `body { background }` en `globals.css` (un `.bg-canvas`
  vs. un selector de elemento `body` gana el de clase, sin importar el orden), así que sin sacarlo
  el cambio no se hubiese visto.
- `BarraNavegacion.tsx`/`BarraLateralSeccion.tsx`: fondo transparente, texto claro, y el estado
  activo se invirtió a "pill" blanca con texto azul oscuro (un acento del mismo azul del fondo no
  se notaba — mismo criterio que usa el propio landing para sus botones sobre el degradé).
- Se recorrieron los ~21 títulos de página (`<h1>` + bajada) y varios spots sueltos que quedaban
  con texto oscuro ilegible sobre el azul, encontrados con una verificación visual real en
  navegador (no alcanzaba con mirar el código): la bibliografía completa de Teoría, los
  encabezados de columna del tablero Kanban (`TableroKanban.tsx`, compartido por los 3 trackers),
  la paginación y el buscador de Empresas (versión anterior del módulo, con research), mensajes de
  "vacío"/"sin resultados" sueltos en Ofertas y Contenido, y el botón de cerrar sesión de "Mi
  cuenta".

**Dos artefactos de las capturas de pantalla que llevaron tiempo diagnosticar (no eran bugs reales
de la app, quedan anotados para no repetir la confusión):**
1. Sin `background-attachment: fixed`, el degradé se repite cada altura de viewport en una página
   más alta que la pantalla (el navegador propaga el fondo del `body` al canvas del documento pero
   lo sigue sizeando contra el viewport, no contra la altura real de la página) — se veía como una
   costura horizontal fea cada ~900px de scroll. Con scroll real (no capturas *fullPage*) esto no
   se nota — es la única razón por la que `fixed` es necesario acá.
2. Las capturas *fullPage* de Playwright combinadas con `background-attachment: fixed` tienen un
   límite conocido: el navegador redimensiona el viewport para capturar la altura completa, pero
   el fondo "fixed" no se repinta correctamente para ese redimensionado — las cards blancas
   aparecían "lavadas"/azuladas en las capturas aunque el color real (confirmado con
   `getComputedStyle`) fuera blanco puro. Con scroll real se ve perfecto. No afecta al usuario
   real, solo a este método de verificación automatizada.

**Verificado:** `tsc --noEmit`, `eslint` y `npm run build` (producción) limpios. Recorrido visual
en navegador real (Playwright) de ~16 pantallas — onboarding, Empresas, Ofertas, Contenido,
Contactos (tabla/tablero/agenda), Auditor, Teoría (con scroll real), Mi cuenta, menú mobile — para
encontrar y corregir los puntos de texto oscuro sobre fondo oscuro que el grep no hubiese
encontrado solo.

**Pendiente / próximos pasos:**
- Ninguno nuevo de esta sesión. Ver la entrada siguiente (26/08/2026, simplificación del tracker de
  Empresas) para el estado actual de ese módulo — varios de los archivos tocados acá (buscador y
  paginación de Empresas) ya no existen tras esa simplificación.

---

## [26/08/2026] — Simplificar el tracker de Empresas: sin research por IA, sin campos legales, estilo tabla

**Hecho:**
Pedido explícito del usuario: sacar `razonSocial`, `cuit` y `facturaciónEstimada`, sacar el
research automático con Claude entero, y que el módulo quede "simplemente un tracker al estilo
tabla" — igual a los otros tres trackers (contactos, candidaturas, contenido). Se replanteó el
módulo completo (era el trabajo grande de la sesión del 25/08) para que coincida con ese patrón
en vez de intentar adaptar lo que ya existía.

- **Backend**: migración `V15__simplificar_tracker_empresas.sql` — `razon_social` se renombra a
  `nombre` (mismo criterio que el campo `empresa` de `tracker_contactos`/`candidaturas`: texto
  libre, sin pretensión de dato legal), se dropean `cuit`/`facturacion_estimada`/
  `fecha_ultimo_research`, y se borra la tabla `empresas_research_snapshots` entera.
  - Se borraron todas las clases de research: `ResearchSnapshot` (+ repo), `EmpresaResearchService`/
    `Ejecutor`, `ResearchJobRegistro`/`Estado`, `ResearchJobNoEncontradoExcepcion`, los 9 DTO de
    research, y `AsyncConfig` (`@Async` no lo usa nada más en el backend).
  - `AnthropicCliente`/`RespuestaAnthropicApi` vuelven al estado previo a la tool de búsqueda web
    (se sacaron `generarJsonConBusquedaWeb`, `FuenteWeb`, `ResultadoBusquedaWeb`) — se conservó el
    extractor de JSON con bloque balanceado (`extraerJson`/`extraerBloqueBalanceado`), es una
    mejora de robustez genérica que beneficia a todos los llamadores, no solo al research.
  - `EmpresaServicio`: `listar()` vuelve a ser un `List` simple ordenado por nombre (sin
    `Pageable`/`PaginaRespuesta`, que también se borró — no la usaba nadie más).
  - `EmpresaControlador`: `PUT /{id}` pasa a `PATCH /{id}` (mismo verbo que
    `ContactoControlador`/`CandidaturaControlador` para edición parcial — antes era `PUT` porque el
    research necesitaba reemplazar el objeto entero al confirmar).
- **Frontend**: se reescribió `TablaEmpresas.tsx` para que sea una tabla estilo Excel real —
  celdas editables inline (`CeldaTexto`, compartido con `TablaContactos.tsx`, PATCH por campo al
  perder el foco), columnas redimensionables (`ColumnaRedimensionable`), expandir a pantalla
  completa, y una fila en blanco al final para alta rápida (un solo campo obligatorio: nombre) —
  mismo patrón exacto que `TablaContactos.tsx`, sin inventar nada nuevo.
  - Se borraron `FormularioNuevaEmpresa.tsx`, `BadgeConfianza.tsx`, `SeccionNoticias.tsx`,
    `CampoEditableEmpresa.tsx`, `camposEmpresa.ts`, `PaginacionEmpresas.tsx`, `BuscadorEmpresas.tsx`
    y la página entera `/empresas/nueva` — ningún otro tracker tiene una página de alta separada
    (el alta vive en la fila en blanco de la tabla), así que tampoco Empresas.
  - `SeccionDatosGenerales.tsx` se reescribió como un form simple no controlado (mismo patrón que
    `FichaContacto.tsx`: inputs con `defaultValue`, `FormData` al submit, PATCH completo) en vez
    del form controlado con badges de confianza que tenía antes.
  - `/empresas` y `/empresas/[id]` perdieron el `BarraLateralSeccion` — el módulo quedó con una
    sola página real, un sidebar con un único ítem siempre activo no aportaba nada.
- **Bug real encontrado y corregido durante la verificación**: al borrar `/empresas/nueva`, Next.js
  hace fallback al segmento dinámico `/empresas/[id]` con `id="nueva"` en vez de dar 404 — el
  backend devuelve 500 (falla el parseo de UUID en el path variable, un patrón preexistente en
  toda la app, no algo nuevo de esta sesión) y la página explotaba con un error sin manejar.
  Se agregó el mismo manejo que ya usan `FichaContacto`/`FichaCandidatura`/`FichaItemContenido`
  (`try/catch` + `notFound()` de Next.js si no es un problema de sesión) — no se había copiado ese
  patrón al armar el módulo originalmente.

**Verificado:**
- Backend: `mvn clean compile` y `mvn clean test` limpios (94/95, el único que falla sigue siendo
  el de `BuscadorOfertasServicioTest` ya documentado, sin relación). Migración V15 aplicada contra
  Postgres real sin error, arranque limpio con el perfil `local` (key real de Anthropic, aunque ya
  no se usa para Empresas).
- `curl` directo: crear con un solo campo, listar sin paginación, `PATCH` de un campo puntual,
  detalle, y confirmación de que los endpoints de research ya no existen.
- Frontend: `tsc --noEmit`, `eslint` y `npm run build` limpios.
- **Navegador real** (Playwright): `/empresas/nueva` da 404 correctamente, alta desde la fila en
  blanco, edición inline de una celda (blur guarda y persiste), ficha de detalle sin botón de
  research ni sección de noticias, guardar el form de datos generales, agregar contacto, agregar
  interacción — flujo completo sin errores de consola. La primera corrida de este mismo script
  falló en el paso de "agregar contacto" por un selector ambiguo del propio script (dos
  `input[name="nombre"]` en la página, uno del form de datos generales y otro del form de
  contacto) — confirmado con una corrida aislada que la app funcionaba bien antes de arreglar el
  script.

**Pendiente / próximos pasos:**
- Sigue sin haber `DELETE` para empresa/contacto/interacción (mismo pendiente que la sesión
  anterior) — ningún otro tracker lo tenía tampoco al momento de esta simplificación, así que no
  se agregó ahora tampoco.
- Backend y frontend quedaron corriendo al cierre de la sesión, backend con el perfil `local`
  activo (`export SPRING_PROFILES_ACTIVE=local` además del `JAVA_HOME` de siempre).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo. Sigue pendiente la confirmación del usuario sobre el borrado de `CAMBIOS.md`/
  `SPEC.md`/`RESEARCH.md`/`DISENO.md`/`DEPLOY.md` (entradas anteriores).

---

## [26/08/2026] — Login/registro: renglones desparejos del subtítulo

**Hecho:**
Pedido puntual del usuario: el subtítulo blanco debajo de "marca·personal" (en `/login` y
`/registro`) no quedaba centrado — un renglón se veía más largo que otro. Diagnosticado con
capturas de Playwright a 375/430/500px: el `max-w-[26ch]` (login) / `max-w-[30ch]` (registro)
forzaba más cortes de línea de los que el propio `text-balance` podía repartir parejo en 3+
renglones. Se sacó el `max-w-[Nch]` de ambos `<p>` — el subtítulo pasa a usar todo el ancho
disponible del contenedor `max-w-sm`, y `text-balance` reparte bien con menos restricciones.

**Verificado:** capturas en 375/430/500px tras el cambio — una sola línea o un corte de 2 líneas
parejo, en ambas páginas.

---

## [26/08/2026] — Refactor de 5 módulos: Primeros pasos, Ofertas, Contenido, Empresas, Mi cuenta

**Hecho:**
Pedido explícito del usuario, con dos wireframes de referencia (A1: resultados de Ofertas
agrupados por jobboard; A2: grid de cards de formato en el historial de Contenido).

- **Primeros pasos**: `AsistenteOnboarding.tsx` — mientras el perfil no está completo, debajo del
  box de importancia hay un link "Qué hacer vs qué no hacer →" a la página nueva
  `app/onboarding/que-hacer-vs-que-no-hacer/page.tsx` (grid de 2 columnas, ✓/✗). Las dos imágenes
  reales con los ejemplos (bien completo / mal completo) todavía no llegaron — la página usa boxes
  con borde punteado y el texto "Imagen pendiente..." en su lugar. **Pendiente**: el usuario tiene
  que guardar esas dos imágenes en algún path accesible (ej. `frontend/public/onboarding/`) para
  reemplazar los placeholders.
- **Ofertas** (`PanelBusquedaOfertas.tsx`): el cartel "Elegí tus filtros..." bajó a vivir debajo del
  box de filtros/botón "Buscar" (antes competía por espacio a la derecha); la box de explicación de
  keywords a la derecha se estira con `h-full` (CSS grid `align-items: stretch`, sin pixel
  hardcodeado) para igualar la altura de filtros+cartel apilados. Los resultados (Recomendados +
  agrupados por plataforma) bajan a una sección aparte a todo el ancho, separada por una línea
  horizontal — coincide con el wireframe A1. Se sacó "Keywords de búsqueda" de
  `ENLACES_OFERTAS` en `navegacion-secciones.ts` (la página `/ofertas/keywords` sigue existiendo,
  solo dejó de estar linkeada desde el sidebar).
- **Contenido** (`FormularioGeneracion.tsx`): la columna de formatos se estira con `h-full` para
  igualar la altura de YouTube+prompt apilados a la izquierda. Debajo del generador, línea
  divisoria + sección permanente "Contenido generado" (texto a la izquierda / imagen a la derecha,
  con nota de que la generación de imágenes todavía no está implementada).
  - `app/contenido/historial/page.tsx` pasó de lista plana a un grid de cards por formato (estilo
    wireframe A2) — cada card muestra la cantidad de posteos y lleva a
    `app/contenido/historial/[formato]/page.tsx` (página nueva), que agrupa ese formato por fecha.
    El filtro por formato se resuelve en el propio server component (no se tocó el backend — el
    volumen de datos de una app de un solo usuario no lo justifica).
  - **Bug encontrado y corregido en la propia verificación de esta sesión**: la primera versión
    ocultaba el grid entero de cards cuando el usuario todavía no generó nada (mostraba solo el
    texto "Todavía no generaste contenido", sin las cards) — no coincidía con el wireframe A2, que
    muestra siempre el grid completo (cada card en 0 se ve atenuada/deshabilitada). Corregido para
    que el texto de vacío y el grid convivan.
- **Empresas**: volvió a tener `BarraLateralSeccion` con dos ítems — "Tracker" (la tabla existente)
  y "Mapa" (`app/empresas/mapa/page.tsx`, nuevo). El mapa usa Leaflet + OpenStreetMap (sin API key,
  gratis) centrado en Argentina, sin marcadores todavía — el pedido explícito fue "por ahora que
  solo muestre el mapa", los datos de empresas por ciudad quedan para una etapa futura. Se agregó
  `leaflet`/`react-leaflet`/`@types/leaflet` a `package.json`. El componente
  `components/empresas/MapaEmpresas.tsx` usa `next/dynamic(..., { ssr: false })` para
  `MapContainer`/`TileLayer` — Leaflet toca `window` al importarse, y un `"use client"` por sí solo
  no evita que el componente se ejecute igual durante el pase de SSR de Next.js.
- **Mi cuenta** (`app/cuenta/page.tsx`): arriba del botón "Cerrar sesión" se agregó una card con el
  resumen del perfil de marca personal (los ~20 campos que tengan valor cargado, en una grilla
  `dl`), con link a "Completar"/"Editar" según si el perfil existe. Si no hay perfil, muestra un
  mensaje explicando por qué vale la pena completarlo.

**Verificado:**
- `npx tsc --noEmit`, `npx eslint` (todos los archivos tocados) y `npm run build` (producción)
  limpios — sin errores de SSR de Leaflet en la generación estática.
- Navegador real (Playwright), usuario nuevo sin perfil/sin historial: el link "Qué hacer vs qué no
  hacer" navega bien; en Ofertas, el cartel/las alturas parejas/el sidebar sin "Keywords de
  búsqueda" se ven exactamente como el wireframe A1; en Contenido, la altura pareja del generador y
  la sección "Contenido generado" se ven bien, y tras el fix el grid de historial por formato
  siempre se muestra (con las 9 cards en "0 posteos", atenuadas); en Empresas, el sidebar
  Tracker/Mapa funciona y el mapa de Leaflet renderiza tiles reales de OpenStreetMap; en Mi cuenta,
  la card de perfil aparece arriba de "Cerrar sesión". Sin errores de consola nuevos — el único 404
  observado (`POST /api/ofertas/keywords/generar`) es un comportamiento preexistente (el backend no
  puede derivar keywords de un perfil que no existe todavía), no una regresión de esta sesión.
- No se pudo verificar visualmente el estado "con datos" de Ofertas/Contenido/Mi cuenta (habría
  requerido completar el onboarding y generar contenido real dentro de la verificación) — la lógica
  de agrupado/filtrado se revisó por código en cambio.

**Pendiente / próximos pasos:**
- Conseguir del usuario las dos imágenes reales de "qué hacer vs qué no hacer" (ejemplo de inputs
  bien completos / mal completos) para reemplazar los placeholders de
  `app/onboarding/que-hacer-vs-que-no-hacer/page.tsx`.
- Próxima etapa de Empresas (ya mencionada por el usuario): cargar datos reales de empresas de
  software por ciudad en el mapa — hoy `MapaEmpresas.tsx` no tiene marcadores.
- Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo.

---

## [26/08/2026] — Correcciones de ajuste fino sobre el refactor de 5 módulos (dos rondas)

**Hecho:**
El usuario dio feedback visual sobre el refactor anterior en dos rondas sucesivas.

- **Ronda 1** — Primeros pasos: los boxes de "qué hacer/qué no hacer" pasaron de
  `min-h-[480px]` a `min-h-[70vh]` con el contenedor ensanchado a `max-w-[1400px]`, para que
  tuvieran más presencia real en la pantalla. Ofertas/Contenido: primer intento de "llenar" la box
  de keywords y agrandar las cajitas de formato — insuficiente, ver ronda 2.
- **Ronda 2** — el usuario aclaró que en Ofertas y Contenido las columnas izquierda/derecha tienen
  que quedar **exactamente** a la misma altura, no solo "parecida". El enfoque anterior (CSS grid
  `align-items: stretch` + `h-full`) tiene una limitación real: cuando ambas columnas de una fila
  de grid son de altura automática, el alto de la fila = el máximo de las dos, así que si el
  contenido de la derecha (30 keywords, o una grilla de 9 formatos) es intrínsecamente más alto que
  la izquierda, la fila entera crece para acomodarlo — "stretch" solo iguala hacia arriba, nunca
  achica. Por eso la derecha terminaba imponiendo su altura en vez de igualarse a la izquierda.
  - **Solución aplicada en ambos módulos** (`PanelBusquedaOfertas.tsx`, `FormularioGeneracion.tsx`):
    un `ResizeObserver` mide la altura real (en px) de la columna izquierda y la aplica como altura
    fija (`style={{ height: ... }}`) a la derecha — recién con una altura externa fija tiene sentido
    "recortar" el contenido que no entra.
  - **Ofertas**: la box de keywords ahora tiene `overflow-hidden` a esa altura exacta; las pills que
    no entran quedan recortadas (con un degradé blanco al pie para que el corte no se vea feo), y el
    link "Ver más y agregar manual →" queda siempre visible al pie de la box (`mt-auto`). Se
    verificó con un perfil real completado vía API + keywords generadas de verdad por Claude (la key
    de Anthropic sí está configurada en `application-local.yml`) — las dos columnas midieron
    **exactamente** los mismos píxeles (confirmado con `getBoundingClientRect()` en Playwright).
  - **Contenido**: además de la misma técnica de `ResizeObserver`, se achicaron las cajitas de
    formato (`h-28` → `h-20`, pedido explícito del usuario: "que sean más chicas así la box
    encuadra") y el grid de checkboxes quedó en un contenedor con `overflow-y-auto` en vez de
    recortado — a diferencia de las keywords (texto no interactivo), estos son checkboxes reales;
    recortarlos a la mitad los haría difíciles de clickear, así que ante un desborde se scrollea en
    vez de cortarse. Verificado igual con `getBoundingClientRect()`: ambas columnas miden los
    mismos píxeles exactos.

**Verificado:**
- `npx tsc --noEmit`, `npx eslint` (archivos tocados) y `npm run build` (producción) limpios.
- Navegador real (Playwright): capturas de pantalla de los 3 módulos corregidos, y medición directa
  del DOM (`getBoundingClientRect().height` de las columnas izquierda/derecha) confirmando que
  quedan exactamente iguales en Ofertas y en Contenido — no solo "visualmente parecidas".

**Pendiente / próximos pasos:** los mismos de la entrada anterior (imágenes de onboarding, mapa de
empresas por ciudad).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo.

---

## [26/08/2026] — Bug real en el "igualar alturas" de Ofertas/Contenido: la medición estaba contaminada por el propio grid

**Hecho:**
El usuario mandó capturas de su navegador real mostrando que, a pesar de la entrada anterior (que
decía verificado con medición de DOM), las columnas de Ofertas y Contenido seguían sin alinear —
la derecha claramente más alta que la izquierda en ambos módulos.

- **Causa real**: la columna izquierda (la que se mide con `ResizeObserver` para aplicarle esa
  altura a la derecha) es un ítem de CSS grid con `align-items: stretch` (default). Eso significa
  que su propia altura RENDERIZADA ya viene estirada a la altura de la fila — y en el primer
  render, antes de que el `ResizeObserver` corrija nada, esa altura de fila está inflada por el
  contenido sin recortar de la derecha (todas las keywords, o la grilla completa de formatos, sin
  ningún límite todavía). Medir la izquierda en ese momento devuelve la altura de la DERECHA
  disfrazada de altura de la izquierda — un bucle que nunca converge al valor real. La
  "verificación" de la entrada anterior medía la altura de la celda de grid (que por definición de
  `stretch` siempre es igual en las tres columnas), no la altura real del contenido de cada una —
  por eso parecía "verificado" sin estarlo.
- **Fix real**: se agregó `self-start` a la columna izquierda en ambos componentes
  (`PanelBusquedaOfertas.tsx`, `FormularioGeneracion.tsx`) — la saca del `stretch` del grid, así se
  dimensiona por su propio contenido sin importar cuán alta sea la fila, y el `ResizeObserver` mide
  su altura real de una vez.
- **Contenido, pedido adicional del usuario en esta misma ronda**: las cajitas de formato quedaban
  con scroll interno (`overflow-y-auto`) porque a `h-20` la grilla de 9 seguía siendo más alta que
  la columna izquierda real (una vez corregida la medición). Se achicaron más (`h-20` → `h-14`,
  `gap-3` → `gap-2`, texto `text-sm` → `text-xs`) hasta que entran las 9 sin necesitar scroll.

**Verificado:**
- `npx tsc --noEmit`, `npx eslint` y `npm run build` limpios.
- Navegador real (Playwright) con un perfil real completado vía API y keywords reales generadas por
  Claude: se midió el `bottom` de las columnas izquierda y derecha con `getBoundingClientRect()`
  (no la celda de grid, el elemento real) — diferencia de **0px** en Ofertas y en Contenido. En
  Contenido también se confirmó que `scrollHeight === clientHeight` en el contenedor de formatos
  (sin scroll).

**Pendiente / próximos pasos:** los mismos de la entrada anterior (imágenes de onboarding, mapa de
empresas por ciudad).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo.

---

## [27/08/2026] — Nav principal: ocultar Auditor/Teoría y mover Seguimiento al final

**Hecho:**
- Pedido puntual del usuario: sacarle visibilidad a las secciones "Auditor de perfil" y "Teoría"
  de la barra de navegación principal, sin borrarlas del todo.
- Se sacaron las dos entradas del array `ENLACES` en `frontend/src/components/BarraNavegacion.tsx`
  (usado tanto por el nav de escritorio como por el menú hamburguesa mobile, es el mismo array).
  Las rutas `/perfil` y `/teoria`, sus componentes (`components/auditor/`, `components/teoria/`) y
  sus propios listados de sidebar (`ENLACES_PERFIL`, `ENLACES_TEORIA` en
  `lib/navegacion-secciones.ts`) quedaron intactos — solo dejaron de ser alcanzables desde el nav
  de arriba. Para revertir alcanza con volver a agregar esas dos entradas al array.
- No se tocó el botón "Auditor de perfil" del asistente de onboarding
  (`components/onboarding/AsistenteOnboarding.tsx:227`, un `router.push("/perfil")` dentro de un
  paso del wizard) — es parte de un flujo guiado, no un link de sección, y no fue parte de lo
  pedido.
- Segundo pedido en la misma sesión: mover "Seguimiento" al final del mismo array (antes iba
  segundo, justo después de "Primeros pasos"). Orden final del nav:
  Primeros pasos → Ofertas → Contenido → Contactos → Empresas → Seguimiento.
- **Verificado:** cambio acotado a un solo archivo (un array de literales), sin lógica nueva — no
  se corrió build/lint aparte porque no hay riesgo de romper tipos (mismo shape de objeto en todas
  las entradas).

**Decisiones técnicas tomadas:**
- Ocultar en vez de eliminar: se interpretó "sacales visibilidad" literalmente como sacar el link
  del nav, no borrar rutas/componentes/DTOs asociados (el resto de los archivos ya modificados en
  el working tree al empezar la sesión no se tocó, son de otro trabajo en curso).

**Pendiente / próximos pasos:** los mismos de entradas anteriores (imágenes de onboarding, mapa de
empresas por ciudad).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo.

---

## [27/08/2026] — Barra lateral en Contactos + "Analizar contacto"

**Hecho:**
- Pedido del usuario: darle a la sección Contactos (`/networking`) una barra lateral propia, con
  lo que ya había (la carga de CSV) más un ítem nuevo de "analizar contacto". Como el pedido era
  ambiguo sobre qué significa "analizar" y tocaba varios archivos, se preguntó antes de escribir
  código (regla de `CLAUDE.md`, sección "Antes de implementar").
- Al explorar el código se encontró que el backend ya tenía un endpoint terminado y **nunca
  conectado a ninguna pantalla**: `POST /api/trackers/contactos/guia-busqueda`
  (`ContactoServicio.generarGuiaBusqueda`) — dado un contexto libre de a quién se quiere encontrar,
  Claude sugiere términos de búsqueda para la barra de LinkedIn. Incluso tenía ya su proxy en el
  frontend (`app/api/trackers/contactos/guia-busqueda/route.ts`) sin ningún formulario que lo
  llamara.
- El usuario eligió combinar dos funciones bajo un solo ítem de sidebar "Analizar contacto": (1)
  esa guía de búsqueda ya existente, y (3) una función nueva para analizar el texto de un perfil de
  LinkedIn pegado a mano (nunca se hace fetch ni scraping — principio rector). Se resolvió con
  pestañas dentro de la misma página, mismo patrón que el toggle texto/link de "Analizar oferta
  puntual" en Ofertas.
- **Backend** (`com.proyecto.trackers.contactos`): DTOs nuevos `AnalizarPerfilSolicitud` (texto
  pegado) y `AnalisisPerfilRespuesta` (`scoreCompatibilidad`, `porQueValeLaPena`, `comoAbordarlo`,
  `mensajeApertura`); `ContactoServicio.analizarPerfil(...)` arma el prompt (perfil pegado + perfil
  de marca personal del usuario) y llama a `AnthropicCliente.generarJson` — mismo patrón que
  `generarMensajeReconexion`/`generarGuiaBusqueda` (no persiste nada, requiere onboarding completo
  o tira 404); nuevo endpoint `POST /api/trackers/contactos/analizar-perfil` en
  `ContactoControlador`.
- **Frontend:** tipos `AnalizarPerfilDatos`/`AnalisisPerfil`/`GuiaBusquedaDatos`/`TextoGenerado` en
  `lib/tipos.ts`; proxy nuevo `app/api/trackers/contactos/analizar-perfil/route.ts` (mismo patrón
  que el resto de los proxies de esta sección); `ENLACES_CONTACTOS` nuevo en
  `lib/navegacion-secciones.ts` ("Carga de contactos" + "Analizar contacto"); `app/networking/page.tsx`
  ahora usa `BarraLateralSeccion` (antes no la necesitaba, con un solo contenido); página nueva
  `app/networking/analizar/page.tsx` con el componente `components/trackers/contactos/FormularioAnalizarContacto.tsx`
  (pestañas "Analizar un perfil" / "Guía de búsqueda", cada una habla con su propio endpoint).
- **Verificado:** `npx tsc --noEmit` y `npx eslint` (acotado a los archivos tocados) limpios. El
  backend **no se pudo compilar de punta a punta** — `mvn compile` falla en
  `ContenidoServicio.java` (getters/setters de Lombok no encontrados en `ImagenEjemploContenido`,
  `ImagenEjemploPreferencia`, `PosteoGenerado`, `EjemploContenido`) — se confirmó con `git stash`
  que el error **ya existía antes de esta sesión** (ningún archivo de `contenido/` fue tocado
  acá), así que es un problema preexistente y ajeno a este cambio, no algo que haya introducido
  esta sesión. Sigue pendiente de una sesión futura arreglarlo para poder volver a compilar todo
  el backend.

**Decisiones técnicas tomadas:**
- El análisis de perfil pegado no persiste nada (ni tabla ni entidad nueva) — igual que la guía de
  búsqueda y el mensaje de reconexión, es una utilidad de punto en el tiempo, no un registro del
  tracker.
- Pestañas en vez de dos tarjetas simultáneas: pedido explícito del usuario tras la pregunta de
  aprobación del plan.

**Pendiente / próximos pasos:**
- Arreglar el problema preexistente de compilación en `com.proyecto.contenido` (Lombok no genera
  getters/setters en `ImagenEjemploContenido`/`ImagenEjemploPreferencia`/`PosteoGenerado`/`EjemploContenido`)
  antes de poder correr `mvn test`/`mvn compile` de punta a punta otra vez.
- Los mismos pendientes de entradas anteriores (imágenes de onboarding, mapa de empresas por
  ciudad).

**Bloqueos o dudas (si aplica):**
- Ninguno nuevo sobre lo implementado en esta sesión — ver el problema de compilación preexistente
  arriba, que bloquea verificar el backend completo pero no está relacionado a este cambio.

---

## [31/08/2026] — Resolución del bloqueo de compilación del backend (no era un bug de código)

**Hecho:**
- Se retomó el pendiente de la entrada anterior: el backend no compilaba de punta a punta por
  supuestos getters/setters de Lombok faltantes en `ImagenEjemploContenido`,
  `ImagenEjemploPreferencia`, `PosteoGenerado` y `EjemploContenido`.
- Diagnóstico: **no era un bug de código.** Las cuatro clases tienen `@Getter`/`@Setter` bien
  puestos. El problema era que el `mvn` de Homebrew en esta máquina (`/opt/homebrew/bin/mvn`) trae
  un wrapper que fija `JAVA_HOME` al JDK genérico `openjdk` (26.0.1) cuando la variable no está
  seteada en el shell, en vez de al `openjdk@21` que pide `pom.xml` — mientras que el `java` suelto
  del `PATH` sí resuelve a la versión 21 (por eso `java -version` mentía y parecía que el JDK
  activo era el correcto). Lombok 1.18.34 no soporta los internals de JDK 26 todavía, así que el
  procesador de anotaciones fallaba en silencio y no generaba los accesores, pero el build no
  cortaba ahí — el `NoClassDefFoundError`/`cannot find symbol` aparecía recién al compilar
  `ContenidoServicio.java`, que es quien los usa.
- Confirmado corriendo `mvn compile` con `JAVA_HOME` apuntado a mano al `openjdk@21` de Homebrew:
  compila limpio. Con eso resuelto, `mvn clean test` corrió las 94 pruebas del backend por primera
  vez en varias sesiones. Salieron dos problemas más, ambos independientes del de Lombok:
  1. Un `NoClassDefFoundError: PerfilMarcaPersonalRespuesta` en `ContactoServicioTest` al correr
     sin `clean` — era una clase compilada vieja quedada en `target/` de un build anterior (de
     antes de algún refactor de paquetes), no un problema real. Se resolvió solo al usar
     `mvn clean test` en vez de `mvn test`.
  2. Un test roto de verdad: `BuscadorOfertasServicioTest` (paquete `ofertas`) tenía un caso
     (`buscar_conMasDeDiezOfertasCombinadas_capaAlTopeAntesDeCachear`) que esperaba que el tope
     duro de resultados por búsqueda fuera 10, pero el propio comentario en
     `BuscadorOfertasServicio.MAXIMO_OFERTAS_POR_BUSQUEDA` (commit `4ef8e2f`, refactor de paquetes)
     explica que ese tope se subió a propósito de 10 a 40 porque el frontend de `/ofertas` arma
     "Recomendados" + hasta 4 grupos "por plataforma" de 5 ofertas cada uno a partir del mismo
     pool — el test simplemente no se había actualizado junto con ese cambio de negocio. Se
     renombró el test a `buscar_conMasDeCuarentaOfertasCombinadas_capaAlTopeAntesDeCachear` y se
     ajustaron los números (50 ofertas de entrada, tope esperado 40) para que valide el
     comportamiento actual e intencional en vez del viejo.
- **Verificado:** `mvn clean test` con `JAVA_HOME` correcto — 94/94 tests OK, sin fallos ni
  errores.

**Decisiones técnicas tomadas:**
- No se tocó `pom.xml` ni se fijó ningún `JAVA_HOME`/toolchain a nivel de proyecto — es un problema
  de configuración de esta máquina (el wrapper de `mvn` de Homebrew), no del repo. Si vuelve a
  aparecer el mismo síntoma (getters/setters de Lombok "faltantes" que compilan bien en el IDE),
  revisar primero qué JDK está usando el `mvn` de la terminal (`mvn -v`) antes de sospechar del
  código.
- El único cambio de código real fue actualizar el test desactualizado de
  `BuscadorOfertasServicioTest` para que coincida con el tope de 40 ya vigente en producción — no
  se tocó `BuscadorOfertasServicio.java`.

**Pendiente / próximos pasos:**
- Si se quiere evitar que este problema de `JAVA_HOME` vuelva a confundir a alguien en esta
  máquina, considerar exportar `JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home`
  en el perfil de shell (no se hizo en esta sesión por ser un cambio al entorno de la máquina, no
  al repo, y no fue pedido).
- Los mismos pendientes de entradas anteriores (imágenes de onboarding, mapa de empresas por
  ciudad).

**Bloqueos o dudas (si aplica):**
- Ninguno.
