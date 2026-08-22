# Features del sistema

Referencia técnica de cada feature del sistema — qué hace y cómo está implementada. No es un changelog (eso es `PROGRESO.md`) ni marketing: es para que una sesión nueva (humana o de Claude Code) entienda rápido qué existe, dónde vive el código, y qué límites reales tiene cada pieza.

El sistema es un copiloto personal de marca profesional y búsqueda de empleo: arma tu perfil de marca personal, audita tu presencia en plataformas de empleo, genera contenido con tu voz, te ayuda a encontrar ofertas, y prioriza tu red de contactos. Backend Spring Boot 3 (Java 21, Maven) + Postgres, frontend Next.js (App Router, TypeScript) + Tailwind v4, multi-usuario vía JWT. **Principio rector no negociable:** el sistema nunca actúa dentro de LinkedIn ni de ninguna otra plataforma de empleo en nombre del usuario — cero bots, cero scraping masivo, cero sesiones headless. Todo output es para copiar/pegar o ejecutar manualmente. Tampoco hardcodea vocabulario específico de una industria (skills, roles) en la lógica de negocio — todo es texto libre o catálogos configurables.

---

## 1. Autenticación y multi-usuario

**Qué hace:** cualquiera puede registrarse sin invitación (no hay datos compartidos entre usuarios que proteger de un alta abierta); cada módulo del sistema queda scopeado automáticamente por usuario, de modo que un usuario nunca puede leer ni tocar datos de otro.

**Cómo está implementado:**
- `backend/src/main/java/com/proyecto/auth/AuthControlador.java` — `POST /api/auth/login` y `POST /api/auth/registro` (este último hace auto-login: devuelve el JWT directo, sin exigir un segundo paso).
- `JwtServicio.java` firma tokens HMAC con vida de **7 días** — desviación intencional del esquema típico de refresh corto, aceptable por ser una app personal de bajo tráfico.
- `JwtFiltroAutenticacion.java` lee el header `Authorization: Bearer` en cada request y autentica en el `SecurityContext`; el frontend nunca ve ese header directo — Next.js lo agrega server-side a partir de una cookie `httpOnly` (`sesion_token`).
- `ContextoUsuarioActual.java` es el único punto donde el resto de los módulos (onboarding, auditor, contenido, ofertas, trackers) resuelve el `usuario_id` real a partir del email del JWT — cada repositorio filtra por ese id (`findByUsuarioId`, `findByIdAndUsuarioId`) para que no haya IDOR entre usuarios.
- `BootstrapUsuarioAdmin.java` sigue existiendo como conveniencia de desarrollo (crea un usuario si la tabla está vacía), no como el único punto de alta.
- Migración: `V10__agregar_multiusuario.sql`.

**Límite conocido:** `ContextoUsuarioActual` resuelve el usuario con una consulta a `usuarios` por email en cada request (no embebe el id en el JWT) — costo aceptado como despreciable para el volumen de esta app, documentado explícitamente en el propio archivo.

---

## 2. Primeros pasos (onboarding) — perfil de marca personal

**Qué hace:** wizard de 5 bloques que arma el perfil de marca personal del usuario — es la base de la que leen todos los demás módulos (auditor, generador de contenido, keywords de ofertas, mensajes de networking).

**Cómo está implementado:**
- Entidad `backend/src/main/java/com/proyecto/onboarding/PerfilMarcaPersonal.java` — una fila por usuario (`usuario_id` único), con Lombok por la cantidad de campos (20+). Los campos de tipo lista (`industrias_interes`, `pilares_contenido`, `valores_no_negociables`, `tres_palabras`, `paises_interes`, `regiones_interes`, `formatos_preferidos`) son columnas `text[]` de Postgres vía `@JdbcTypeCode(SqlTypes.ARRAY)`.
- Los 5 bloques: (1) objetivo — `objetivoPrincipal` (único campo `NOT NULL`), rol buscado, industrias/países/regiones de interés, modalidad; (2) marca personal — descripción en una frase, pilares de contenido, tono, logros, línea roja; (3) personalidad — diferenciador, anécdota profesional, valores no negociables, 3 palabras, referente profesional, interés personal; (4) trayectoria — primer trabajo relevante, percepción a desmentir, certificaciones/estudios; (5) ritmo y formato — frecuencia de posteo semanal, formatos preferidos.
- `PerfilMarcaPersonalServicio.java`: el bloque 1 crea la fila (es el único con campo obligatorio); los bloques 2-5 solo la editan y rechazan con `IllegalStateException` si todavía no existe. `bloques_completados` guarda el **bloque más alto ya guardado** (`Math.max`), no un contador que solo suma — así, editar un bloque anterior después de haber completado los 5 no hace retroceder el indicador de progreso.
- `PerfilMarcaPersonalControlador.java`: `GET /api/onboarding/perfil`, `PUT /api/onboarding/perfil/bloque/{1..5}`.
- Frontend: `frontend/src/components/onboarding/AsistenteOnboarding.tsx` — wizard client-side con `IndicadorProgreso.tsx` (barra segmentada de 5 pasos). Si `perfilInicial.bloquesCompletados >= 5`, en vez de arrancar directo en el formulario del bloque 5 muestra una pantalla "Perfil de marca personal completado" con dos botones: **"Revisar y editar mi perfil"** (arranca el recorrido completo desde el bloque 1, con los datos ya cargados) y "Continuar al auditor de perfil". Este comportamiento se agregó después de detectar que la versión anterior dejaba caer al usuario directo en el bloque 5 sin ningún aviso.
- Migración: `V2__crear_tabla_perfil_marca_personal.sql`.

---

## 3. Teoría

**Qué hace:** contenido educativo curado de solo lectura — el "por qué" detrás de las recomendaciones del sistema (marcos teóricos de empleabilidad, marca personal, networking), con bibliografía asociada.

**Cómo está implementado:**
- Entidades `backend/src/main/java/com/proyecto/teoria/ConceptoTeorico.java` (campos: `categoria`, `titulo`, `resumen`, `contenidoExtendido`, `bibliografiaRelacionada` como `uuid[]`, `orden`) y `Bibliografia.java`. **No tienen `usuario_id`** — es contenido global, no por-usuario.
- `TeoriaServicio.java` resuelve `bibliografia_relacionada` contra un mapa en memoria para devolver los objetos completos, no UUIDs sueltos. `TeoriaControlador.java`: `GET /api/teoria/conceptos`, `GET /api/teoria/bibliografia`.
- Migraciones: `V3__crear_tablas_teoria.sql` (esquema) + `V4__seed_contenido_teorico.sql` (8 conceptos + 8 referencias curadas a mano).
- El enum de `categoria` contempla 5 valores: `empleabilidad`, `marca_personal`, `networking`, `busqueda_estrategica`, `bienestar_en_la_busqueda` — pero las dos últimas **nunca tuvieron contenido curado** (0 filas en `conceptos_teoricos` para esas categorías, confirmado contra la base real). Por eso se sacaron de `frontend/src/lib/navegacion-secciones.ts` (`CATEGORIAS_TEORIA` pasó de 5 a 3 entradas) — ya no aparecen ni en la barra lateral ni en la página, aunque siguen siendo valores válidos en la base y en el backend si algún día se cura contenido para ellas.
- Frontend: `frontend/src/app/teoria/page.tsx` agrupa los conceptos por categoría; `frontend/src/components/BarraLateralSeccion.tsx` implementa scroll-spy real con `IntersectionObserver` sobre los `id` de cada `<section>` (las anclas de la barra lateral, `/teoria#categoria`, resaltan la categoría visible mientras se scrollea, con clic-to-scroll suave). Un intento anterior de esto mismo se había revertido por un bug (el resaltado comparaba `pathname` exacto, que un hash nunca cambia).

---

## 4. Auditor de perfil multi-plataforma

**Qué hace:** el usuario pega un campo de su perfil (LinkedIn u otra plataforma) y recibe una evaluación — "está bien" o una sugerencia concreta lista para pegar — coherente con su marca personal. Nunca toca nada dentro de la plataforma, solo evalúa texto pegado.

**Cómo está implementado:**
- `backend/src/main/java/com/proyecto/auditor/AuditorServicio.java` arma el prompt combinando `ReglasPlataforma.obtenerPara(plataforma)` + `ResumenPerfilTexto.construir(perfil)`, y le pide a Claude un JSON `{"estado": "ok"|"ajuste_sugerido", "sugerencia": "...", "comentario": "..."}` vía `AnthropicCliente.generarJson`.
- `ReglasPlataforma.java` (package-private): para LinkedIn hay reglas detalladas con pesos reales (headline ~5x más peso que otros campos, primeras 3 skills pesan más, etc.); para el resto de las plataformas usa principios genéricos de perfil profesional completo — es una limitación real de research documentada en el propio archivo, no del diseño.
- Cada auditoría se persiste como fila **nueva** en `auditorias_perfil` — nunca se pisa una auditoría anterior, así queda historial completo por campo/plataforma. `AuditoriaPerfilRepository` tiene `findAllByUsuarioIdOrderByFechaAuditoriaDesc` y una variante filtrada por plataforma+campo.
- `AuditorControlador.java`: `POST /api/auditor/perfil`, `GET /api/auditor/perfil/historial?plataforma=&campo=`.
- Migración: `V5__crear_tabla_auditorias_perfil.sql`.
- **Depende de `ANTHROPIC_API_KEY`** — sin ella, `POST /api/auditor/perfil` falla con `503 ClaudeNoConfiguradoExcepcion`. Si tampoco hay perfil de marca personal completado, falla antes con 404 (`PerfilInexistenteExcepcion`).

---

## 5. Generador de contenido

**Qué hace:** genera posteos listos para revisar a partir de un tema (o de un video de YouTube), en la voz del perfil de marca personal, calibrados contra una biblioteca de ejemplos curados (texto + imágenes), y pasados por una autocrítica automática antes de mostrarse.

**Cómo está implementado:**
- `backend/src/main/java/com/proyecto/contenido/CatalogoFormatos.java`: catálogo fijo de 9 formatos (`meme`, `infografia`, `carrusel`, `texto_simple`, `encuesta`, `cita_visual`, `lista_tips`, `comparacion`, `caso_real`), tres de ellos marcados `visual=true` (necesitan además una `guiaVisual` generada, no la imagen final — el sistema nunca genera la pieza gráfica, solo la describe).
- `SelectorEjemplos.java` (package-private): filtro de segundo nivel dentro de los ejemplos ya filtrados por formato — prioriza los que tengan más palabras en común entre `pilarContenido` y el tema pedido. Determinístico, sin embeddings ni llamada extra a ninguna API (conjuntos chicos, alcanza con contar palabras).
- `ContenidoServicio.generar()` arma un prompt por cada formato tildado, genera un borrador (`generarBorrador`), lo evalúa contra una rúbrica de 5 puntos (`evaluarBorrador`, hook/sin links/pregunta de cierre/tono coherente/estructura del formato), y si no aprueba **regenera exactamente una vez** (no es un loop indefinido) incorporando las observaciones. `pasoAutocritica` en `PosteoGenerado` guarda si aprobó a la primera.
- Marcar un posteo como `"usado"` alimenta la biblioteca: `guardarComoEjemploAprobado` crea un `EjemploContenido` nuevo con `origen="aprobado_por_usuario"` y `usuarioId` propio del usuario (nunca se mezcla con la biblioteca semilla compartida) — feedback loop real con contenido que efectivamente funcionó.
- **Biblioteca de imágenes de ejemplo** (`AlmacenImagenesEjemplo.java`, `ImagenEjemploContenido.java`): carpeta compartida en disco, curada copiando/borrando archivos a mano (no hay upload desde la app) — `sincronizarDesdeDisco()` da de alta/baja filas automáticamente según lo que encuentre en disco en cada request, sin paso manual adicional aparte de mover el archivo. `marcarMeGusta`/`quitarMeGusta` (`ImagenEjemploPreferencia`) registran preferencia por usuario, que `SelectorImagenesEjemplo.java` usa para priorizar qué imágenes entran al prompt (tope `MAXIMO_IMAGENES_EN_PROMPT = 4`). Las imágenes se mandan a Claude como adjuntos reales vía `AnthropicCliente.generarJsonConImagenes` (no solo se describen en texto).
- **Prompt desde YouTube** (`backend/src/main/java/com/proyecto/contenido/youtube/ExtractorYoutube.java`): `POST /api/contenido/youtube/prompt` extrae la transcripción (recortada a 12.000 caracteres, `MAXIMO_CARACTERES_TRANSCRIPCION`) o, si no hay transcripción disponible, usa título+descripción, y le pide a Claude un prompt de tema (no un resumen del video) para que el usuario lo use como punto de partida del generador.
- Endpoints en `ContenidoControlador.java`: `GET /formatos`, `POST /generar`, `GET /historial`, `PATCH /{id}/estado`, `POST /youtube/prompt`, `GET/POST/DELETE /imagenes-ejemplo...`.
- Migraciones: `V6__crear_tablas_contenido.sql`, `V7__seed_ejemplos_contenido.sql` (2 ejemplos por formato, 18 en total — el objetivo real es 5-10 por formato, curaduría pendiente), `V12__crear_imagenes_ejemplo_contenido.sql`, `V13__imagenes_ejemplo_carpeta_compartida.sql`.
- Frontend: `frontend/src/app/contenido/page.tsx` (generador), `frontend/src/components/contenido/PanelYoutube.tsx`, `frontend/src/components/contenido/BibliotecaImagenesEjemplo.tsx`, `frontend/src/app/contenido/imagenes-ejemplo/page.tsx`.
- **Depende de `ANTHROPIC_API_KEY`** para generar/autocriticar/extraer prompt de YouTube — sin ella, 503.

---

## 6. Búsqueda de ofertas

**Qué hace:** el usuario nunca escribe keywords a mano (aunque puede agregar las suyas) — el sistema las genera con IA a partir del perfil, busca en fuentes externas de empleo en paralelo, cachea, rankea por compatibilidad, y devuelve hasta 10 resultados. Además permite analizar una oferta puntual (pegada por texto o link) para obtener score + mensaje de contacto + info de a quién postular.

**Cómo está implementado:**
- **Keywords** (`backend/src/main/java/com/proyecto/ofertas/KeywordServicio.java`): `generarKeywordsIniciales()` le pide a Claude entre 8 y 15 keywords a partir de rol buscado + industrias + pilares de contenido. `agregarManual()` permite alta manual (`origen="manual"`), que es la única que se puede borrar a mano — las generadas por IA se gestionan solas. Cada 20 búsquedas registradas por usuario (`CADA_N_BUSQUEDAS`, disparado desde el propio flujo de búsqueda, sin scheduler propio), `desactivarKeywordsDeBajoRendimiento()` apaga las que nunca trajeron nada relevante en al menos 3 búsquedas, y `generarVariantesDesdeLasQueRindieronBien()` le pide a Claude variantes de las que sí funcionaron.
- **Fuentes externas** (`backend/src/main/java/com/proyecto/ofertas/fuentes/`), estado real verificado contra el código (coincide con `KEYS.md`, raíz del repo):
  - `ArbeitnowCliente.java` y `RemoteOkCliente.java` — **implementadas y funcionando**, feeds públicos sin key.
  - `AdzunaCliente.java` y `JoobleCliente.java` — implementadas pero **nunca probadas contra la API real** (sin credenciales en este entorno de desarrollo), marcadas como "ADVERTENCIA HONESTA" en el propio código; se activan solo si `ADZUNA_APP_ID`+`ADZUNA_APP_KEY` / `JOOBLE_API_KEY` están seteadas.
  - `GetOnBoardCliente.java` y `TorreCliente.java` — **`estaDisponible()` devuelve `false` fijo**, `buscar()` siempre retorna vacío. Configurar sus keys no activa nada todavía; solo queda un `log.warn`.
  - `JSEARCH_RAPIDAPI_KEY` está declarada en `PropiedadesFuentesOfertas` pero **no existe ninguna clase cliente** para JSearch.
- `BuscadorOfertasServicio.java` (package-private): cachea por hash de `(keywords activas + región/país)` con ventana de 24h (`VENTANA_CACHE`); lanza las fuentes "primarias" (`arbeitnow`, `remoteok`, `getonboard`, `torre` — aunque dos de esas cuatro no hagan nada) en paralelo con `WebClient`/`Flux.merge`, timeout de 10s por fuente; solo recurre a fuentes "secundarias" (adzuna, jooble) si no juntó al menos `UMBRAL_MINIMO_RELEVANTES = 5` resultados con score ≥ 30. Tope duro `MAXIMO_OFERTAS_POR_BUSQUEDA = 10`, aplicado **antes** de cachear.
- `ScoreCompatibilidadOferta.java`: rol buscado coincide en el puesto (+40), industrias/pilares coinciden en puesto+descripción (+30), modalidad coincide (+20), país o región de interés coincide (+10). Score barato (sin Claude) porque corre sobre *todos* los resultados de una búsqueda para rankear, no sobre una oferta puntual.
- `AnalisisOfertaServicio.java`: `POST /api/ofertas/analizar` — una sola llamada a Claude que devuelve score + mensaje de reclutador (estructura Hook → Conexión → Prueba concreta → Pedido de bajo compromiso) + tipo/valor de contacto + recomendación. Si el usuario pega un link de LinkedIn, **rechaza explícitamente** con `IllegalArgumentException` ("no se hace fetch a links de LinkedIn, principio rector") y pide que pegue el texto; para otras plataformas sí hace un fetch puntual del HTML pegado por el usuario (no es scraping en bulk).
- `OfertasControlador.java`: `GET /buscar`, `POST /analizar`, `GET/POST/DELETE /keywords...`.
- Migración: `V9__crear_tablas_ofertas.sql`.
- **Depende de `ANTHROPIC_API_KEY`** para generar keywords y para analizar una oferta puntual — la búsqueda en sí (`GET /buscar`) no necesita Claude, solo las fuentes externas.

---

## 7. Trackers (candidaturas, contactos, contenido)

**Qué hace:** tres tableros de seguimiento con base técnica compartida — candidaturas laborales, contactos de networking, y contenido que se posteó — cada uno con su propio esquema de datos pero la misma UI (tablero kanban por etapa/estado, o tabla).

**Cómo está implementado:**
- Paquete compartido `backend/src/main/java/com/proyecto/trackers/` con tres subpaquetes independientes (`candidaturas`, `contactos`, `contenido`), cada uno con su propia entidad, repositorio, servicio y controlador — sin una capa de abstracción común en el backend, cada uno vive en su propia tabla (`tracker_candidaturas`, `tracker_contactos`, `tracker_contenido`).
- Frontend: `frontend/src/components/trackers/TableroKanban.tsx` (componente genérico compartido por los tres — recibe `columnas`, `items`, `obtenerEtapa`, `renderCard`) y `frontend/src/components/trackers/ToggleVista.tsx` (selector tablero/tabla vía query param `?vista=`, no estado de cliente, para que la vista elegida sobreviva a un refresh).
- **Cross-linking real:** tanto `Candidatura` (`ManyToOne` a `Contacto`, columna `contacto_id`) como `ItemContenido` pueden vincularse a un `Contacto` existente — ambos servicios usan `findByIdAndUsuarioId` (no `findById`) al vincular, para que no se pueda enganchar el contacto de otro usuario.
- **Candidaturas** (`CandidaturaServicio.java`): etapas reales de proceso de selección — `aplicado → primera_entrevista → tecnica → final → oferta/rechazo` (`ETAPAS_CANDIDATURA`, `frontend/src/components/trackers/candidaturas/constantes.ts`). `resumen()` calcula cuántas están activas (no en etapa cerrada) y qué porcentaje avanzó más allá de "aplicado". Puede nacer a mano o completa (con score/contacto ya resueltos) desde "Analizar oferta puntual" del módulo Ofertas.
- **Contenido** (`ItemContenidoServicio.java`): CRUD simple **sin IA** — es el calendario editorial de seguimiento de publicación, no el generador (`com.proyecto.contenido`, feature 5). Estados: `idea → borrador → en_revision → programado → publicado` (`ESTADOS_CONTENIDO`).
- Migración: `V11__reconstruir_trackers.sql` (reconstrucción completa reemplazando el viejo `networking` + candidaturas sueltas de `ofertas`).

---

## 8. Contactos / Networking dentro del tracker

**Qué hace:** alta manual de contactos o importación del `Connections.csv` que LinkedIn manda por email al pedir la copia de datos — nunca se scrapea ni se busca nada por cuenta propia. Cada contacto recibe un score de alineación automático, y el sistema puede generar (nunca enviar) mensajes de reconexión y sugerencias de términos de búsqueda.

**Cómo está implementado:**
- Entidad `backend/src/main/java/com/proyecto/trackers/contactos/Contacto.java`: etapa real del embudo de networking `objetivo → contactado → en_conversacion → activo/dormido` (`ETAPAS_CONTACTO`), campo `relacion` (texto libre: ex_companero/referido/contacto_frio/mentor/otro son los valores que usa el frontend, pero no hay un `CHECK` en la base) y `contexto` (texto libre de cómo se conocieron — reemplaza el viejo campo de "posición actual").
- `ImportadorConnectionsCsv.java` (package-private): el CSV real de LinkedIn trae líneas de "Notes:" antes del encabezado — el parser busca la primera línea que empieza con "First Name" y arranca ahí. Tolera 3 formatos de fecha distintos, deja `null` si no reconoce ninguno en vez de romper toda la importación por una fila rara.
- `ContactoServicio.importarCsv()`: hace upsert por `urlLinkedin`. Un contacto **nuevo** del CSV arranca en etapa `"contactado"` (ya es una conexión real, no un objetivo en frío) con el score inicial calculado si hay perfil. Uno **existente** solo actualiza nombre/empresa que trae el CSV — nunca pisa etapa, notas, tags ni relación cargados a mano.
- `CalculadoraScoreAlineacion.java` (package-private, lógica pura sin acceso a datos): empresa del contacto coincide con alguna industria de interés del perfil (+40), el `contexto` contiene palabras de reclutamiento (reclut/recruit/talent/rrhh/hr/people) o palabras del rol buscado (+30), la `relacion` es `mentor` o `referido` (+20), hubo interacción previa registrada o el último contacto fue hace ≤6 meses (+10). Se recalcula en cada `actualizar()` y en cada `agregarInteraccion()`, no solo al importar.
- `generarMensajeReconexion()` y `generarGuiaBusqueda()`: ambos vía `AnthropicCliente.generarJson`, con el prompt de sistema explícito de que el asistente de guía de búsqueda "NUNCA busca nada él mismo, solo sugiere qué escribir" en la barra de LinkedIn — coherente con el principio rector.
- `ContactoControlador.java`: `POST /` (alta), `POST /importar` (multipart), `GET/PATCH/DELETE /{id}`, `GET/POST /{id}/interacciones`, `POST /{id}/mensaje-reconexion`, `POST /guia-busqueda`.
- Migración: `V11__reconstruir_trackers.sql` (mismo archivo que el resto de los trackers).
- **Depende de `ANTHROPIC_API_KEY`** solo para mensaje de reconexión y guía de búsqueda — alta, importación de CSV y score de alineación funcionan sin ella.

---

## 9. Landing público, "Cómo funciona" y acceso (login/registro)

**Qué hace:** las pantallas previas a tener sesión — landing público, explicación del sistema, y las propias login/registro.

**Cómo está implementado:**
- `frontend/src/proxy.ts` protege todas las rutas salvo `/`, `/login`, `/registro`, `/como-funciona` y `/api/auth/*` (`esRutaPublica`). Un usuario ya logueado que pisa `/`, `/login` o `/registro` se redirige a `/onboarding`; a diferencia de esas tres, `/como-funciona` **no** redirige a un usuario logueado que la visite a propósito (contenido informativo, no tiene sentido bloquearlo).
- `frontend/src/app/page.tsx` — landing público con hero, dos CTA ("Ver cómo funciona" → `/como-funciona`, "Crear cuenta" → `/registro`).
- `frontend/src/app/como-funciona/page.tsx` + `frontend/src/components/landing/ComoFunciona.tsx` — página propia (no una sección scrolleable del landing; se cambió de un anchor `#como-funciona` a ruta propia tras feedback explícito) que presenta los 5 módulos del sistema en capítulos que se revelan al scrollear, vía `IntersectionObserver` sobre cada `<article>` (fade + leve subida, una sola vez, sin `position: sticky` — un intento anterior con capas apiladas y scroll-pin no renderizó bien y se descartó a favor de esta versión más simple y robusta).
- `frontend/src/app/login/page.tsx` y `frontend/src/app/registro/page.tsx`: formularios contra `POST /api/auth/login` / `POST /api/auth/registro` vía proxies de Next.js que setean la cookie `httpOnly`. Ambos comparten la clase `.landing-hero` (degradé oscuro, `frontend/src/app/globals.css`) con un resplandor radial propio (`--color-primary-light`) y un link "← Volver" a `/`.
- Tokens de color reusados en estas pantallas (`frontend/src/app/globals.css`, bloque `@theme inline`): `--color-primary` `#1d4e8c`, `--color-primary-dark` `#153a69`, `--color-primary-tint` `#e7eff8`, `--color-primary-light` `#3e72ae` y `--color-primary-deep` `#0b1f3a` (estos dos últimos son los extremos del degradé de `.landing-hero`, promovidos a tokens con nombre cuando `ComoFunciona.tsx` los empezó a reusar).

---

## 10. Notificaciones

**Qué hace, hoy, literalmente nada.** Es un placeholder: `frontend/src/app/notificaciones/page.tsx` muestra "Todavía no hay notificaciones." Sin datos, sin endpoint propio, sin tabla en la base. Existe solo porque se agregó un ícono de campana en la barra de navegación que necesitaba adónde apuntar. No hay ningún backend de notificaciones diseñado todavía — si se construye, es trabajo completamente nuevo, no una extensión de algo existente.

---

## 11. Cliente de Anthropic/Claude (capa compartida)

**Qué hace:** único punto de contacto con la API de Claude — todos los módulos que generan texto con IA pasan por acá.

**Cómo está implementado:**
- `backend/src/main/java/com/proyecto/claude/AnthropicCliente.java` — `RestClient` síncrono contra `https://api.anthropic.com/v1/messages` (no reactivo: cada llamada es puntual, a diferencia de las búsquedas paralelas de ofertas que sí usan `WebClient`).
- Dos formas de uso: `generarTexto(promptSistema, promptUsuario)` (texto libre) y `generarJson(promptSistema, promptUsuario, Class<T>)` (le pide a Claude que responda JSON siguiendo el schema descrito en el prompt de sistema, y lo parsea con Jackson contra `T`). Un tercer método, `generarJsonConImagenes(...)`, adjunta imágenes reales en base64 (usado por el generador de contenido).
- `extraerJson()` tolera que Claude envuelva la respuesta en un bloque \`\`\`json a pesar de que el prompt le pida no hacerlo.
- **Fail-fast si falta la key:** si `ANTHROPIC_API_KEY` está vacía, `enviarMensaje()` lanza `ClaudeNoConfiguradoExcepcion` antes de intentar la llamada HTTP — mapeada a **503** por `ManejadorExcepciones` (`backend/src/main/java/com/proyecto/common/ManejadorExcepciones.java`), en vez de dejar que un 401 crudo de la API externa llegue confuso hasta el frontend. `RespuestaClaudeInvalidaExcepcion` (→ 502) si Claude no devuelve JSON parseable.
- **Módulos que dependen de esta clase:** auditor (feature 4), generador de contenido — texto, autocrítica y prompt de YouTube (feature 5), keywords + análisis de oferta puntual (feature 6), mensaje de reconexión + guía de búsqueda (feature 8). Sin `ANTHROPIC_API_KEY` configurada, los cinco módulos siguen arrancando y sirviendo el resto de sus endpoints (listar, crear, editar) — solo las llamadas que efectivamente necesitan IA fallan con 503. Ver `KEYS.md` (raíz del repo) para el detalle completo de qué variables de entorno hacen falta.
- Modelo configurado por default: `claude-sonnet-5` (`ANTHROPIC_MODELO`, con default en `application.yml`).
