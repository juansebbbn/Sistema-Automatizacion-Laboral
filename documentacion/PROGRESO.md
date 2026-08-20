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

## [20/08/2026] — Recuadro azul (borde grueso) en las cards principales de cada página

**Hecho:**
- Pedido: que las "boxes" de las distintas páginas tengan el mismo recuadro azul que ya tenía el
  cartel de importancia del onboarding ("Esta sección es la base de todo el sistema" —
  `border-2 border-primary`, en vez del borde gris fino `border border-border` que usa el resto
  de las cards).
- Se aplicó `border-2 border-primary` al panel/card **principal** de cada página o sección — el
  formulario o contenedor central que representa "lo importante" de esa pantalla — en: login,
  registro, filtro de Ofertas, panel de keywords, análisis de oferta puntual, guía de búsqueda de
  networking, importar CSV, ficha de contacto (sus 4 secciones), ficha de candidatura (sus 3
  secciones), tabla de contactos, formulario del auditor y formulario del generador de contenido.
- **A propósito no se tocaron**: las cards repetidas de una lista (`TarjetaConcepto` en Teoría,
  `TarjetaOferta`, `TarjetaPosteo`, las tarjetas del tablero kanban de candidaturas, el historial
  de auditorías) ni los bloques secundarios anidados dentro de una card ya azul (resultados,
  "cómo contactar", sugerencias) — darles el mismo peso visual a decenas de ítems repetidos
  hubiese sido ruido, no énfasis, y contradice que el azul es "acción/énfasis puntual", no
  decoración pareja (`documentacion/DISENO.md`). Tampoco se tocó el resto del onboarding (la card
  de "completado" y la del wizard en sí) — solo se pidió llevar ESE recuadro a otras páginas.
- **Verificado**: `tsc`/`eslint`/`next build` limpios. Con Playwright: Ofertas, Networking y
  Perfil muestran las cards principales con el borde azul grueso; Teoría (que usa solo cards
  repetidas de concepto) queda sin cambios, como se esperaba — sin errores de consola.

**Decisiones técnicas tomadas:**
- **Solo la card principal por página/sección, no cada `<div>` con borde:** el pedido señalaba un
  ejemplo puntual (una card destacada, no todas las cards del onboarding) — se interpretó como
  "dale ese mismo peso visual a lo principal de cada pantalla", no "todo borde gris pasa a azul".
  Si el usuario quería literalmente todas las cards (incluidas las repetidas), es un ajuste
  acotado a los 5 archivos que quedaron afuera.

**Pendiente / próximos pasos:**
- Ninguno específico. Backend y frontend quedaron corriendo al cierre de la sesión.

**Bloqueos o dudas (si aplica):**
- Ninguno.
