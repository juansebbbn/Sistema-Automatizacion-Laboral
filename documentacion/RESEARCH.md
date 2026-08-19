# Research: Automatización de búsqueda de empleo y marca personal profesional

> **Documento vivo — para lectura del usuario.** Contiene el research, el razonamiento y las decisiones de producto detrás del proyecto. La especificación técnica de implementación vive por separado en `SPEC.md`. Última actualización: 11 de agosto de 2026.

---

## 1. Resumen del proyecto

**Qué es:** una aplicación web personal que **asiste** al usuario a mejorar su visibilidad y marca personal profesional, y a hacer networking y búsqueda de empleo de forma más eficiente. Nació enfocada en LinkedIn, pero el sistema está pensado para trabajar con **múltiples plataformas de empleo** (sección 6) y para poder generalizarse eventualmente **más allá de roles IT** (sección 10).

**Por qué:** el trabajo manual de mantenerse visible, buscar ofertas, escribir mensajes y hacer networking consume mucho tiempo y energía. La idea es que el sistema haga el trabajo pesado de investigación, redacción y organización, y el usuario solo ejecute las acciones finales dentro de cada plataforma.

**Principio rector (no negociable):** el sistema **nunca actúa dentro de LinkedIn (ni de ninguna otra plataforma de empleo) en nombre del usuario**. No hay bots, no hay scraping masivo automatizado, no hay sesiones headless, no hay extensiones que interactúan con las plataformas. Todo lo que el sistema genera (posteos, mensajes, listas de contactos, análisis de ofertas) queda listo para que **el usuario mismo lo copie y pegue** o lo ejecute manualmente, desde su navegador y su sesión real. Este principio se aplica igual a cualquier plataforma que se sume en el futuro, no solo a LinkedIn.

**Para quién:** uso personal (vos), pensado como un copiloto de carrera / personal branding.

---

## 2. Research: factores que impulsan la visibilidad en LinkedIn (2026)

Resumen de lo investigado sobre cómo funciona el algoritmo de LinkedIn hoy:

- El algoritmo <cite index="2-1">prioriza contenido según la relevancia para los intereses y la red del usuario, y pasó de premiar la cantidad de impresiones a valorar interacciones significativas como comentarios reflexivos</cite>.
- <cite index="6-1">Los perfiles personales tienen mucho más alcance orgánico que las páginas de empresa: las páginas de empresa hoy llegan a apenas ~1.6% de sus seguidores</cite>, así que como estrategia de marca personal, publicar desde el perfil propio es más efectivo que depender de una página corporativa.
- Formato de contenido: <cite index="4-1">los carruseles (documentos multi-slide), documentos nativos, videos cortos y encuestas suelen superar al texto plano porque invitan a la interacción y exploración</cite>. <cite index="4-1">Terminar el posteo con una pregunta clara que invite a responder también ayuda</cite>.
- Enlaces externos: <cite index="1-1">poner links externos en el cuerpo del posteo perjudica la visibilidad</cite>; conviene mantener el contenido "nativo" (sin salir de LinkedIn) y, si hace falta un link, ponerlo en el primer comentario — aunque una fuente advierte que en 2026 <cite index="5-1">LinkedIn empezó a ocultar o enterrar el primer comentario del autor</cite>, por lo que esa técnica ya es menos confiable.
- Qué medir: <cite index="4-1">lo que más pesa hoy son los comentarios y los compartidos (no los reposts, que valen menos)</cite>, más que los likes.
- Señales adicionales que se están volviendo relevantes: <cite index="3-1">el tiempo de permanencia en el post (dwell time), la velocidad de engagement inicial y la distribución asistida por IA</cite>.
- El perfil en sí también pesa como factor de contexto: <cite index="1-1">los perfiles completos, con recomendaciones/endorsements y que muestran actividad constante de valor, son favorecidos</cite>.

**Conclusión operativa:** el generador de posteos debe priorizar contenido nativo (texto + imagen/documento/carrusel), evitar links externos en el cuerpo, sugerir una pregunta de cierre, y variar formatos.

### 2.1 Checkboxes de formato/estilo — orientar qué tipo de contenido generar

Pedido nuevo: que el usuario pueda elegir, con checkboxes, qué **estilo/formato** de contenido quiere generar para un tema puntual (ej. Meme, Infografía, y otros), y que ese formato determine de qué "carpeta" de ejemplos el sistema saca la referencia — no solo el tema o el tono.

**Formatos sugeridos como checkboxes** (ampliando el set que ya existía — texto/carrusel/infografía/encuesta — con formatos adicionales de buen desempeño en LinkedIn):

| Formato | Qué es | Por qué vale la pena incluirlo |
|---|---|---|
| **Meme** | Imagen con humor/ironía + texto corto superpuesto, sobre una situación reconocible de la industria | Formato en franco crecimiento en LinkedIn 2026 por su altísimo ratio de interacción vs. esfuerzo — genera identificación rápida ("esto me pasó a mí") sin pedirle al lector que lea mucho. |
| **Infografía** | Documento visual con datos/pasos organizados gráficamente | Ya estaba contemplado; formato con foco en enseñar algo de forma escaneable. |
| **Carrusel (documento multi-slide)** | Ya contemplado en la sección 2 — slides secuenciales que se deslizan | Alto engagement documentado (sección 2). |
| **Texto simple / storytelling** | Post de texto puro con una anécdota o reflexión | El formato más versátil y el que menos fricción de producción tiene. |
| **Encuesta (poll)** | Pregunta con opciones de LinkedIn | Ya contemplado; genera interacción de bajo esfuerzo para el lector. |
| **Cita/quote visual** | Frase corta destacada en una pieza gráfica simple | Fácil de producir, funciona bien como contenido "liviano" entre posteos más elaborados. |
| **Lista o tips (listicle)** | Post de texto estructurado como lista numerada de consejos/aprendizajes | Muy escaneable, buen formato para posicionar expertise concreta. |
| **Comparación / antes-después** | Contraste de dos situaciones, enfoques o resultados | Útil para mostrar evolución profesional o contrastar mitos vs. realidad del propio campo. |
| **Caso real / historia de éxito** | Relato de un proyecto o desafío puntual con resultado | Conecta directo con el "Bloque 3 — Personalidad y voz auténtica" del onboarding (sección 8.2), que ya pide anécdotas profesionales. |

**Cómo se combinan formato + perfil + ejemplos:** el checkbox de formato es el filtro de primer nivel — determina de qué categoría de ejemplos (few-shot) parte el sistema (ver `SPEC.md` sección 8.4 para el detalle técnico de cómo se organiza esa biblioteca por categoría). Sobre ese subconjunto ya filtrado por formato, el sistema aplica un segundo filtro por pilar de contenido/tema más cercano al pedido puntual del usuario, y por último inyecta el perfil de marca personal (tono, voz, línea roja) para adaptar el resultado. El usuario puede marcar más de un formato a la vez para un mismo tema, y el sistema genera una versión por cada formato marcado.

**Límite honesto a documentar:** el sistema genera **texto** (copy, guion, estructura), no imágenes reales. Para formatos visuales (meme, infografía, cita visual), el output es el texto + una "guía visual" en palabras (qué imagen/plantilla usar, dónde va el texto superpuesto, qué estructura tiene la pieza) — el usuario arma la pieza gráfica final él mismo (o en una herramienta de diseño), salvo que en el futuro se sume generación de imágenes al sistema, lo cual no está en el alcance actual.

---

## 3. Marco legal: qué SÍ y qué NO se puede automatizar

Esto es la base de seguridad del proyecto — y aplica por igual a LinkedIn y a cualquier otra plataforma que el sistema incorpore (sección 6). Research sobre los Términos de Uso de LinkedIn:

### Lo que LinkedIn prohíbe explícitamente
Según la política de "Prohibited software and extensions" de LinkedIn: <cite index="15-1">desarrollar, dar soporte o usar software, dispositivos, scripts, robots o cualquier otro medio o proceso (incluyendo crawlers, plugins de navegador y extensiones) para scrapear el Servicio o copiar perfiles y otra data; usar bots u otros métodos automatizados para acceder al Servicio, agregar o descargar contactos, o enviar/redirigir mensajes; y overridear medidas de seguridad o bypassear controles de acceso o límites de uso</cite>.

Esto está reforzado por el User Agreement: <cite index="8-1">la Sección 8.2 del User Agreement de LinkedIn prohíbe bots y otros métodos automatizados para acceder a la plataforma, agregar contactos o enviar mensajes, y una política separada del Help Center prohíbe herramientas de terceros que scrapeen o automaticen actividad</cite>.

### Cómo detecta LinkedIn la automatización
La clave no es "automatizado vs. manual", sino el origen de la acción: <cite index="9-1">si estás logueado como vos mismo, navegando LinkedIn de la misma forma que lo harías manualmente, la actividad es tuya; la detección de LinkedIn no mira si hiciste una acción, sino de dónde vino esa acción</cite> (sesión de bot vs. sesión de navegador real).

### Consecuencias de romper esta línea
<cite index="11-1">Las violaciones tienen penalidades escalonadas: restricciones de nivel 1 desactivan funciones por 1-24 horas, las de nivel 2 bloquean la cuenta por 3-14 días y requieren verificación de identidad, y las de nivel 3 son baneos permanentes con menos de 15% de éxito en apelaciones</cite>. Legalmente, además, el caso hiQ Labs confirmó que <cite index="8-1">estos términos son exigibles como contrato, así que saltárselos implica una exposición real más allá de una simple restricción de cuenta</cite>.

### Decisión de diseño
Dado este research, el sistema se construye 100% del lado "seguro":

| Categoría | Ejemplos | ¿Lo hace el sistema? |
|---|---|---|
| Generación de contenido/texto | Redactar posteos, mensajes, comentarios sugeridos | ✅ Sí — el usuario copia y pega |
| Análisis y organización de información | Dashboard de ofertas, scoring de matches, priorización de contactos | ✅ Sí — usando fuentes públicas/APIs legítimas, no scraping del perfil de terceros dentro de ninguna plataforma |
| Cuestionarios y definición de estrategia | Onboarding de marca personal, calendario editorial sugerido | ✅ Sí |
| Acciones dentro de LinkedIn u otra plataforma (postear, enviar mensajes, dar likes, conectar, ver perfiles en bulk) | Bots, extensiones, sesiones automatizadas | ❌ No — siempre lo ejecuta el usuario manualmente |
| Scraping de perfiles o datos de cualquier plataforma | Crawlers, headless browsers, extracción masiva de datos de terceros | ❌ No |

Esta tabla es la regla de oro del proyecto — cualquier feature nueva que se le ocurra sumar al usuario en el futuro se evalúa primero contra esta tabla antes de pasar a `SPEC.md`, sin importar de qué plataforma se trate.

---

## 4. Campos del perfil de LinkedIn a optimizar

Research sobre qué campos pesan más en la búsqueda/ranking interno de LinkedIn (recruiter search) y en la primera impresión humana:

**Dato de base:** <cite index="16-1">LinkedIn ranking favorece los perfiles completos: los perfiles con todas las secciones llenas reciben 40 veces más oportunidades que los incompletos</cite>, y <cite index="16-1">la plataforma funciona, en la práctica, como un ATS para redes profesionales</cite>.

Campos ordenados por impacto (de mayor a menor peso, según coinciden varias fuentes):

1. **Headline (titular):** <cite index="20-1">es el campo individual más importante para la visibilidad en las búsquedas de LinkedIn — se indexa con 5 veces más peso que otros campos</cite>. <cite index="23-1">El motor de búsqueda de reclutadores lo indexa fuertemente, y un titular que solo dice "Product Manager en Acme Corp" desaprovecha la mayor parte del espacio disponible para palabras clave</cite>.
2. **Foto de perfil y banner:** <cite index="18-1">forman parte de la sección de introducción, que LinkedIn describe como la sección superior del perfil y lo primero que ve cualquier visitante</cite>; junto al headline, generan la primera impresión de claridad rápida (especialmente relevante en contextos B2B).
3. **Sección "Acerca de" (About):** <cite index="19-1">tiene 2.600 caracteres disponibles, pero solo los primeros 200-300 se ven antes del botón "ver más", así que esas primeras líneas son las que más importan</cite>. Estructura recomendada: gancho + rol actual, trayectoria, logros con evidencia, qué se busca, y un cierre con llamado a la acción.
4. **Experiencia:** conviene redactarla con logros medibles en vez de listar tareas — <cite index="24-1">convertir los bullets de experiencia en resultados cuantificables es uno de los pasos de mayor impacto</cite>.
5. **Skills (aptitudes):** <cite index="20-1">LinkedIn permite hasta 100 skills, pero el orden importa mucho: las primeras 3 se muestran de forma prominente y pesan más en el ranking de búsqueda</cite>. <cite index="20-1">Las validaciones (endorsements) también suman peso algorítmico — un perfil con 50+ validaciones en una skill rankea mejor que uno con 5</cite>.
6. **Featured (destacados):** <cite index="16-1">está ubicada en un lugar prominente cerca del inicio del perfil y permite mostrar trabajos, artículos, links y contenido multimedia, pero la mayoría de la gente la deja vacía, desperdiciando ese espacio</cite>.
7. **Recomendaciones (recommendations):** funcionan como prueba social del perfil; se recomienda apuntar a 5 o más.
8. **Actividad reciente / recencia:** <cite index="23-1">actualizar el perfil (agregar una skill, editar un bullet, publicar algo) refresca la "señal de recencia" que el algoritmo usa como factor</cite>. <cite index="22-1">Publicar al menos una vez por semana ya genera un impulso significativo de visibilidad</cite>.
9. **URL personalizada y visibilidad pública:** ayuda al descubrimiento fuera de LinkedIn (ej. en buscadores de Google).
10. **Educación, ubicación e industria:** campos de contexto/filtrado que también forman parte de la sección de introducción indexada.

**Conclusión operativa:** el sistema debería incluir un **checklist/auditor de perfil** que evalúe estos campos en este orden de prioridad (headline → foto/banner → about → experiencia → skills → featured → recomendaciones → recencia), y generar sugerencias de texto listas para pegar en cada campo — sin nunca editar el perfil automáticamente.

**Extensión a otras plataformas:** este nivel de detalle (con estudios y datos concretos de peso por campo) existe públicamente para LinkedIn porque es, de lejos, la red profesional más estudiada. Para otras plataformas de empleo (Get on Board, Torre.ai, etc.) no hay el mismo volumen de research público sobre "qué campo pesa más en su algoritmo interno" — así que el auditor de perfil multi-portal (ver `SPEC.md` sección 7) parte de principios generales de completitud y claridad de perfil, no de datos de peso específicos como los que sí tenemos para LinkedIn. Esto es una limitación real del research, no del diseño del sistema.

---

## 5. Análisis competitivo — sistemas parecidos que ya existen

Hay bastante mercado ya armado, pero está fragmentado en 3 categorías que **ningún jugador combina completamente** dentro del marco 100% seguro. Esto es justo el hueco de diferenciación del proyecto.

### 5.1 Categoría A — Generación de contenido / marca personal en LinkedIn
| Herramienta | Qué hace | Enfoque de seguridad |
|---|---|---|
| **Taplio** | <cite index="29-1">Combina generación de posts con IA, creación de carruseles, programación de contenido, analíticas y generación de leads con acceso a 3M+ contactos de LinkedIn</cite> | Riesgosa: <cite index="26-1">sus funciones de automatización le generaron restricciones de cuenta a usuarios en abril de 2025</cite>. Algunas de sus funciones (auto-comentarios, auto-DMs) requieren su extensión de Chrome, lo cual expone la cuenta a mayor riesgo. |
| **AuthoredUp** | <cite index="28-1">Editor de formato (negrita, bullets, emojis), previsualización multi-dispositivo, analíticas propias más profundas que las nativas de LinkedIn</cite>. <cite index="28-1">No tiene generador de posts con IA — no escribe contenido por vos</cite> | <cite index="26-1">Prácticamente sin riesgo de cuenta: no usa automatización ni overlays</cite>. Es solo un editor/organizador, no un asistente estratégico. |
| **Supergrow** | <cite index="25-1">Generación de contenido con IA entrenada en el estilo de escritura propio, desde $19/mes</cite> | <cite index="31-1">Usa APIs oficiales de LinkedIn para programar, y no automatiza acciones de engagement que violen los términos</cite>, aunque advierte que el auto-comentario debe usarse con cuidado. |
| **Kleo** | IA de marca personal que aprende la voz de escritura del usuario | Enfocada en autenticidad de voz, no en volumen. |
| **Shield Analytics** | Analíticas profundas de LinkedIn (audiencia, rendimiento de posts) | Solo analítica, no genera contenido. |
| **Brandled / Postbeam** | Generación de contenido + "AI Strategist" + (Postbeam) detección de leads cálidos | Cubren LinkedIn y X; apuntan a equipos/agencias, no a uso personal. |

**Punto en común:** ninguna de estas resuelve marca personal + búsqueda de empleo + networking en un solo flujo. Están hechas para creadores de contenido B2B/ventas, no para alguien buscando trabajo.

### 5.2 Categoría B — Optimización de perfil
| Herramienta | Qué hace | Límite |
|---|---|---|
| **Careerflow** | <cite index="42-1">Suite completa: autocompletado de postulaciones, tracker de trabajos, optimizador de perfil de LinkedIn, generador de elevator pitch, redacción de emails de networking (agradecimiento, pedido de referido, seguimiento), generador de "personal brand statement", e importación de contactos de networking desde LinkedIn</cite> | Es la que más se acerca al scope de este proyecto. <cite index="43-1">Su optimizador de perfil da sugerencias, pero es el usuario quien las aplica manualmente en LinkedIn</cite> — mismo principio de seguridad que estamos usando acá. Es genérica y no genera posteos con una estrategia de contenido de largo plazo. |

### 5.3 Categoría C — Búsqueda de empleo / tracking
| Herramienta | Qué hace | Límite |
|---|---|---|
| **Teal** | <cite index="34-1">Dashboard de tracking de postulaciones, guarda ofertas vía extensión de navegador, recordatorios de seguimiento</cite>; <cite index="41-1">compara resumen contra la descripción del puesto con un Match Score</cite> | <cite index="36-1">Asiste pero no automatiza: no aplica por vos</cite>. No tiene componente de marca personal ni generación de contenido. |
| **Simplify.jobs** | <cite index="34-1">Autocompleta formularios de postulación en distintos job boards</cite> | Enfocado 100% en volumen de postulación, no en networking ni marca personal. |
| **Jobscan** | <cite index="34-1">Compara el resumen contra una descripción de puesto específica y da un puntaje de coincidencia (match score)</cite> | Solo optimización de resumen/ATS. |
| **JobCopilot / LazyApply** | Auto-apply agresivo a volumen | <cite index="40-1">Alto riesgo: LazyApply reporta restricciones de cuenta frecuentes; este tipo de herramientas de auto-apply agresivo son justamente el tipo de automatización que genera bans</cite>. |

### 5.4 Conclusión: dónde está el hueco y cómo nos diferenciamos

Ningún competidor cubre **las cuatro patas al mismo tiempo, con seguridad total y personalizado a la estrategia del usuario**:

1. **Nadie combina marca personal + búsqueda de empleo + networking en un solo sistema pensado para un buscador de empleo individual.**
2. **La mayoría de las herramientas de contenido sacrifican seguridad de cuenta por volumen/automatización.** Nuestro proyecto parte de la premisa opuesta.
3. **Nadie conecta directamente "oferta laboral encontrada" → "mensaje inteligente sugerido al reclutador"** como un flujo único.
4. **La estrategia de contenido no está atada al objetivo de conseguir empleo** en las herramientas de personal branding existentes.
5. **Nadie ofrece contenido teórico/educativo integrado** (sección 9) ni un enfoque multi-plataforma y multi-industria pensado de fábrica (secciones 6 y 10).

**Propuesta de diferenciación del proyecto:** onboarding único que define marca personal y objetivo de empleo a la vez, todo el journey en un solo dashboard, cero automatización de acciones sin excepciones, contenido educativo integrado, y diseño pensado desde el día uno para no depender de una sola plataforma ni de una sola industria.

---

## 6. Fuentes de datos: ofertas laborales, en múltiples plataformas y regiones

### 6.1 LinkedIn Jobs API NO es una opción

- <cite index="58-1">LinkedIn no ofrece una API pública de búsqueda de empleo (Jobs Search API) de acceso abierto; su ecosistema oficial de jobs está construido para partners que publican vacantes, no para desarrolladores que quieren buscar o agregar listados existentes</cite>.
- <cite index="52-1">Los datos de empleo de LinkedIn solo están disponibles a través de la Talent API, exclusiva para partners certificados</cite>, y <cite index="53-1">el acceso al Marketing Developer Platform está reservado en la práctica para partners enterprise, con aprobación de 4-8 semanas en el mejor caso y hasta 4-6 meses para productos de Talent/Recruiter</cite>. No es viable para un proyecto personal.
- <cite index="60-1">La API pública de Indeed fue discontinuada en 2023</cite> — se descarta como fuente directa.

### 6.2 Plataformas y fuentes por región

El sistema no se limita a LinkedIn ni a Argentina/LatAm — se diseñó para poder buscar por país específico y por región amplia (LATAM, Europa, Norteamérica, Asia, resto del mundo). La cobertura real de fuentes legítimas varía mucho por región:

| Región | Fuentes principales legítimas | Calidad de cobertura |
|---|---|---|
| **LATAM** (con foco en Argentina) | Get on Board (API propia, curado tech), Torre.ai (API + MCP, gratis), Adzuna (parcial), Jooble | Buena para tech; floja fuera de tech (ver 6.4) |
| **Norteamérica** | Adzuna, Jooble, USAJOBS (empleo federal EE.UU.), endpoints de ATS (Greenhouse, Lever, Ashby), JSearch | Muy buena, mercado más maduro en APIs abiertas |
| **Europa** | Adzuna (fuerte en UK/DE/FR/ES/IT), Jooble, **EURES** (portal oficial de la Comisión Europea, +31 países, +2M vacantes) | <cite index="21-1">EURES conecta a quienes buscan empleo con empleadores en toda la UE, EEE y Suiza, con datos de 31 países</cite>, pero <cite index="19-1">no tiene una API pública gratuita para desarrolladores individuales — el acceso estructurado es vía agregadores de pago (ej. Techmap) o scrapers no oficiales</cite>, que quedan descartados por la misma regla de la sección 3. Se accede a datos de Europa vía Adzuna/Jooble (que sí cubren varios países europeos) en vez de EURES directo. |
| **Asia y resto del mundo** | Adzuna (cobertura parcial en India, Singapur), Jooble (60+ países, mejor cobertura global), JSearch | La más floja de todas — pocos agregadores gratuitos con buena cobertura; se compensa con Jooble como fuente de mayor alcance geográfico y con la carga manual de ofertas (sección 6.5) |
| **Feeds remotos globales** | Arbeitnow, RemoteOK, Remotive, Himalayas, Jobicy | Sin distinción de país — todo full remote, útil como categoría propia además de las regiones geográficas |

### 6.3 Fuentes concretas (detalle técnico completo en `SPEC.md` sección 5)

| Fuente | Por qué suma |
|---|---|
| **Get on Board (GetOnBrd)** | <cite index="29-1">Portal curado de empleos tech en LatAm y remoto</cite> con <cite index="30-1">API oficial propia</cite> |
| **Torre.ai** | <cite index="31-1">"Recruitment Operating System" con API y MCP Server, publicación y búsqueda gratis</cite> |
| **Adzuna** | Agregador multi-fuente, buena cobertura en Norteamérica y Europa, 1.000 llamadas/mes gratis |
| **Jooble** | Mejor alcance geográfico global entre las gratuitas (60+ países) |
| **Feeds remotos** (Arbeitnow, RemoteOK, Remotive) | Buenos para la categoría "100% remoto" sin filtro de país |
| **JSearch (RapidAPI)** | <cite index="20-1">Lee resultados de Google for Jobs (LinkedIn, Indeed, Glassdoor, ZipRecruiter)</cite>, fuente complementaria de volumen |
| **USAJOBS / endpoints de ATS** | Casos puntuales (empleo federal EE.UU., o monitorear una empresa específica) |

**Descartado — Computrabajo, Bumeran, ZonaJobs:** <cite index="11-1">no ofrecen API pública propia</cite>; solo <cite index="12-1">scrapers no oficiales de terceros</cite>, que violan sus ToS igual que descartamos para LinkedIn.

### 6.4 El sistema no le pide keywords al usuario — las determina solo

En vez de pedirle al usuario que escriba manualmente qué palabras buscar (fricción innecesaria, y el usuario probablemente no sepa qué términos rinden mejor en cada fuente), el sistema **deriva las keywords de búsqueda automáticamente** del perfil de marca personal armado en el onboarding (rol buscado, industrias de interés, skills, pilares de contenido). Además, **guarda un registro interno de rendimiento por keyword** (cuántos resultados trajo, cuántos resultaron relevantes según el score de compatibilidad) para ir afinando solo, con el tiempo, qué términos usar más y cuáles descartar — sin que el usuario tenga que intervenir. El detalle técnico de este mecanismo está en `SPEC.md` sección 9.

### 6.5 Dos conceptos distintos: "plataforma de origen" (visible) vs. "fuente técnica interna" (oculta)

Esto se refina en esta sesión porque surgió un pedido nuevo (6.9) que obliga a separar dos cosas que antes se trataban como una sola:

- **Fuente técnica interna:** la API/agregador que el backend consulta para traer datos (Adzuna, Jooble, JSearch, USAJOBS, endpoints de ATS). Es un detalle de implementación puro — mostrarlo no le aporta nada al usuario y ata la experiencia a decisiones técnicas que pueden cambiar. **Esto nunca se muestra al usuario**, sin excepción.
- **Plataforma de origen:** la plataforma real donde la oferta está publicada (LinkedIn, Get on Board, Torre.ai, Indeed, Glassdoor, la web de carreras de una empresa, etc.). Esto **sí es información relevante para el usuario** — es sobre qué plataforma va a terminar postulándose, no un detalle técnico — así que sí se muestra y sí se puede filtrar por ella (sección 6.9).

Para Get on Board y Torre.ai, ambos conceptos coinciden (son a la vez la fuente técnica y la plataforma de origen, porque el sistema las consulta directo). Para Adzuna, Jooble y JSearch, son cosas distintas: son fuentes técnicas (agregadores) que devuelven ofertas cuya plataforma de origen real puede ser variada — y en el caso de JSearch, sí viene identificada explícitamente (ver 6.9).

### 6.6 Análisis de oferta pegando un link

El usuario puede pegar el link de una oferta puntual que encontró en cualquier plataforma para que el sistema la analice y genere el mensaje al reclutador. Acá hay un matiz importante de seguridad: **para links de LinkedIn, el sistema no hace fetch automático de la página** (sería scraping de una página de LinkedIn, lo cual cae en la prohibición de la sección 3) — en ese caso, se le pide al usuario que pegue el **texto** de la oferta en vez del link. Para links de otras plataformas (Get on Board, Torre.ai, una página de carreras de una empresa, etc.), el sistema sí puede traer el contenido de esa página puntual vía un fetch simple, porque es una lectura puntual de una página pública que el usuario mismo eligió y pegó — un caso muy distinto a un scraper que recorre un sitio en bulk. El detalle técnico está en `SPEC.md` sección 9.

### 6.7 Estrategia de uso eficiente de recursos por búsqueda

Como varias de las fuentes tienen límites mensuales gratuitos (ej. Adzuna 1.000 llamadas/mes), el sistema necesita minimizar cuántas veces golpea cada API por cada búsqueda del usuario. La estrategia (detalle técnico en `SPEC.md` sección 9):

- **Caché de resultados:** una búsqueda con la misma combinación de keywords derivadas + región/país no vuelve a llamar a las APIs si ya se buscó recientemente (ventana de tiempo configurable, ej. 24-48hs) — se sirve desde una tabla de caché interna.
- **Orden de consulta priorizado:** se consultan primero las fuentes sin límite estricto o más generosas (feeds remotos, Get on Board, Torre.ai), y solo se recurre a las fuentes con cupo limitado (Adzuna, JSearch) si hace falta completar resultados.
- **Corte temprano:** si las primeras fuentes ya devuelven suficientes resultados relevantes (score de compatibilidad alto), no hace falta seguir consultando el resto de las fuentes para esa búsqueda puntual.
- **Búsqueda programada, no on-demand pura:** dado que es un solo usuario, tiene sentido correr una búsqueda "de fondo" una vez por día (o con la frecuencia que el usuario defina) en vez de golpear las APIs cada vez que el usuario abre el dashboard — el dashboard muestra el resultado ya cacheado, y el usuario puede forzar una búsqueda nueva manualmente si quiere.

### 6.8 Contactos de networking — sí existe una vía 100% oficial

- <cite index="68-1">LinkedIn permite exportar las conexiones de primer grado a un archivo CSV directamente desde la configuración de la cuenta, sin necesidad de plan pago ni herramientas de terceros; esta función está integrada en toda cuenta gratuita y LinkedIn está legalmente obligada a ofrecerla bajo el Artículo 20 del GDPR (derecho a la portabilidad de datos)</cite>.
- Cómo se obtiene: <cite index="68-1">Configuración y privacidad → Privacidad de datos → "Obtener una copia de tus datos" → seleccionar "Conexiones" → solicitar archivo</cite>. <cite index="67-1">LinkedIn envía el archivo por email dentro de las 24 horas</cite>, aunque en la práctica <cite index="68-1">suele tardar entre 10 y 24 minutos</cite>.
- Qué incluye: <cite index="69-1">nombre, apellido, título, empresa y fecha de conexión; los emails solo aparecen si el contacto habilitó explícitamente compartirlos</cite>, lo cual ocurre en <cite index="67-1">apenas el 10-20% de los casos</cite>.
- Limitación: <cite index="69-1">no se pueden exportar perfiles de gente que todavía no es conexión de primer grado</cite>.

**Decisión de diseño:** el módulo de networking no busca contactos nuevos por fuera de LinkedIn ni scrapea perfiles de terceros. Trabaja sobre el `Connections.csv` que exporta el propio usuario, y para contactos nuevos genera una guía de búsqueda asistida que el usuario ejecuta manualmente.

**Tracker de contactos:** el módulo funciona como tracker persistente, con fecha de primera conexión, fecha de última interacción, posición/empresa actual, nivel de prioridad, tipo de contacto, estado de la relación, y un historial cronológico de cada interacción, más un score de alineación automático. Detalle técnico completo en `SPEC.md` sección 10.

### 6.9 Filtro por plataforma de origen ("buscar solo en LinkedIn")

Pedido nuevo: poder elegir buscar solo en una plataforma puntual (ej. "solo LinkedIn"), sin que eso implique mostrar las fuentes técnicas internas (que siguen ocultas según 6.5).

**Cómo se resuelve:** ninguna de las fuentes técnicas (Get on Board, Torre.ai, Adzuna, Jooble) trae ofertas *originadas* en LinkedIn — son plataformas independientes. La única fuente que sí puede identificar la plataforma de origen real de cada oferta es **JSearch**, porque agrega resultados de Google for Jobs, que indexa (entre otras) publicaciones hechas originalmente en LinkedIn, Indeed, Glassdoor y ZipRecruiter, y devuelve esa procedencia como un dato del resultado (`job_publisher`). Entonces:

- El filtro de plataforma que ve el usuario (LinkedIn / Get on Board / Torre.ai / Indeed / Glassdoor / Otras) es un filtro sobre el campo **`plataforma_origen`**, no sobre la fuente técnica.
- Para Get on Board y Torre.ai, `plataforma_origen` coincide directamente con la fuente (porque son consultadas directo).
- Para el resto (Adzuna, Jooble), `plataforma_origen` queda como "otras/sin identificar", porque esos agregadores no exponen de qué plataforma sacaron cada aviso.
- Para JSearch, `plataforma_origen` se completa con el valor real que devuelve (`LinkedIn`, `Indeed`, `Glassdoor`, etc.).

**Limitación honesta a comunicar en el producto:** si el usuario marca "buscar solo en LinkedIn", el resultado va a ser bastante más acotado que una búsqueda general, porque la mayoría de las fuentes del sistema no son de origen LinkedIn — el filtro solo puede mostrar lo que JSearch logre identificar como originado ahí. Esto no es una limitación de diseño, es una limitación real de qué datos existen públicamente y de forma legal (recordar `RESEARCH.md` sección 6.1: LinkedIn no tiene una API de búsqueda abierta). El sistema debería mostrar esto de forma transparente en la UI (ej. "resultados limitados: esta plataforma tiene cobertura parcial") en vez de dar la sensación de que está buscando exhaustivamente en LinkedIn.

### 6.10 Información de contacto de la oferta — análisis por IA, no por reglas fijas

Cada plataforma presenta de forma muy distinta cómo contactar a quien publicó la oferta: a veces es un link a un ATS externo (Greenhouse, Lever, Workday), a veces un email directo en el texto, a veces un botón de postulación interno de la plataforma sin ningún contacto visible (ej. "Easy Apply" de LinkedIn), a veces el nombre de una persona de RRHH mencionado en el cuerpo del aviso, y a veces solo la web general de la empresa.

**Por qué no conviene resolver esto con reglas fijas (regex/scraping de patrones):** un extractor basado en reglas (ej. "buscar algo con forma de email", "buscar la palabra 'aplicar'") se rompe constantemente porque el formato varía por plataforma, por empresa y hasta por el estilo de quien redactó el aviso — es exactamente el tipo de tarea de comprensión de texto no estructurado donde un modelo de lenguaje rinde mucho mejor que un patrón fijo.

**Decisión de diseño:** cada vez que el sistema procesa una oferta (venga de búsqueda automática o de un link/texto pegado por el usuario), le pide a Claude, como parte del mismo análisis que ya genera el score y el mensaje al reclutador, que identifique de forma estructurada:
- **Tipo de contacto detectado:** formulario externo de postulación / email directo / postulación interna de la plataforma sin contacto visible / nombre de una persona de RRHH mencionada / página general de la empresa / no se encontró información de contacto.
- **El valor concreto** (el email, el link, o el nombre de la persona), si existe.
- **Una recomendación de próximo paso en lenguaje simple** cuando no hay contacto directo — por ejemplo, sugerir usar el botón oficial de postulación de la plataforma, o buscar a alguien de RRHH de esa empresa dentro del tracker de networking (sección 6.8) en vez de dejar al usuario sin ninguna pista de cómo avanzar.

Esto se muestra en la ficha de la oferta/candidatura de forma clara y separada del resto del análisis, para que el usuario sepa en un vistazo cómo avanzar sin tener que releer el aviso completo. Detalle técnico en `SPEC.md` sección 9.

---

## 7. Cómo se estructura el mensaje al reclutador

- **Longitud:** <cite index="80-1">los mensajes de InMail de menos de 400 caracteres (aprox. 50-70 palabras) obtienen 22% más respuestas que el promedio</cite>, y en cold email a reclutadores <cite index="75-1">se recomienda mantener el mensaje bajo 150 palabras</cite>. Para LinkedIn, apuntamos a **50-70 palabras**.
- **Estructura recomendada (Hook-Proof-Ask):** <cite index="75-1">una línea que ancle por qué se contacta (el puesto específico, una noticia de la empresa, o una conexión mutua), una o dos líneas que conecten la experiencia propia con el rol, un dato de prueba (una métrica o un link de portfolio), y un pedido de bajo compromiso (no pedir el trabajo directamente)</cite>.
- **Qué evitar:** <cite index="78-1">pedir el trabajo en el primer mensaje pone al reclutador en una posición incómoda</cite>; <cite index="78-1">los templates genéricos con placeholders obvios se detectan al instante</cite>; <cite index="78-1">adjuntar el CV en el primer mensaje puede generar fricción</cite>.
- **Timing:** <cite index="79-1">personalizar cada mensaje, mantenerlo corto, y enviarlo de martes a jueves a la mañana mejora la tasa de respuesta</cite>.
- **Tasas de referencia:** <cite index="79-1">los mensajes directos promedian 10.3% de respuesta y los InMail entre 3-8% en general (10-15% cuando están personalizados)</cite>; <cite index="80-1">algunas campañas bien personalizadas llegan a 35-40%</cite>.

**Decisión de diseño:** el generador de mensajes produce, para cada oferta o contacto, un mensaje de **50-70 palabras** siguiendo Hook → Conexión de experiencia → Prueba → Pedido de bajo compromiso.

---

## 8. Cuestionario de onboarding — definición de marca personal y objetivo

### 8.1 Por qué esto es lo más importante de todo el sistema

Todo lo demás (auditor de perfil, generador de contenido, mensajes a reclutadores, priorización de ofertas y contactos) usa como contexto lo que el usuario responde acá. Es, literalmente, garbage in / garbage out: si las respuestas son vagas, apuradas o genéricas, **todo lo que el sistema genere después va a ser igual de genérico**, sin importar cuán bien esté diseñado el resto del producto. El sistema no puede inventar autenticidad ni criterio que el usuario no le dio — solo puede amplificar y organizar lo que recibe.

Por eso el onboarding va a mostrar, antes de la primera pregunta, un texto explícito con esta idea (a implementar tal cual en `SPEC.md` sección 6):

> *"Esta sección es la base de todo el sistema. Cada mensaje, cada posteo y cada priorización que el sistema genere de acá en adelante se construye a partir de lo que respondas ahora. No hay atajos: cuanto más honesto, específico y pensado sea lo que escribas, mejor y más auténtico va a ser el resultado — y cuanto más genéricas sean las respuestas, más genérico (y menos útil) va a ser todo lo que el sistema te ofrezca después. Tomate el tiempo que necesites."*

### 8.2 Cuestionario dividido en secciones (para no abrumar)

Se divide en 5 bloques, mostrados como pasos separados de un wizard, no como un formulario largo de una sola vez (ver progreso visual en 8.3).

**Bloque 1 — Objetivo**
1. ¿Cuál es tu objetivo principal ahora mismo? (buscar empleo activamente / estar abierto a oportunidades sin buscar activamente / posicionarte como referente en tu industria / las tres cosas)
2. ¿Qué tipo de rol/puesto estás buscando o te gustaría que te ofrezcan? (título, seniority)
3. ¿Qué industrias o tipos de empresa te interesan? ¿Hay empresas puntuales en tu radar?
4. ¿Estás abierto a remoto, híbrido, presencial? ¿En qué ubicación/zona horaria? ¿En qué países o regiones estarías dispuesto a trabajar?

**Bloque 2 — Marca personal (identidad profesional)**
5. En una frase, ¿cómo te gustaría que te describa alguien que ve tu perfil por primera vez?
6. ¿Cuáles son 3-5 temas dentro de los que te sentís cómodo hablando/publicando? (pilares de contenido)
7. ¿Qué tono preferís? (cercano y casual / profesional formal / técnico y directo / inspiracional)
8. ¿Tenés logros, proyectos o números concretos que quieras destacar?
9. ¿Hay algo que definitivamente NO querés que el sistema publique o mencione en tu nombre? (línea roja de contenido)

**Bloque 3 — Personalidad y voz auténtica** *(nuevo, para darle más personalidad al onboarding)*
10. ¿Qué te distingue de otros profesionales con un perfil técnico similar al tuyo? (tu diferenciador real, no lo que "debería" ser)
11. Contame brevemente un desafío o proyecto profesional que te haya marcado — algo que puedas convertir en una anécdota o historia de contenido.
12. ¿Qué valores no negociables te gustaría que se noten en cómo te comunicás? (ej. honestidad técnica, calidad sobre velocidad, mentoría, innovación)
13. Si tuvieras que elegir 3 palabras que te describan profesionalmente, ¿cuáles serían?
14. ¿A qué profesional de tu área admirás o seguís, y por qué? (ayuda a calibrar el tono y la aspiración de tu marca)
15. ¿Hay algún interés, hobby o costado personal que te gustaría mostrar de vez en cuando para humanizar tu marca? (opcional)

**Bloque 4 — Trayectoria y contexto** *(nuevo)*
16. ¿Cuál fue tu primer trabajo o proyecto realmente relevante, y qué aprendiste de él?
17. ¿Hay algo que la gente suele asumir mal sobre vos o sobre tu campo, que te gustaría desmentir con tu contenido?
18. ¿Tenés certificaciones, estudios o cursos en curso que quieras que el sistema tenga en cuenta?

**Bloque 5 — Ritmo y formato**
19. ¿Cuántas veces por semana te gustaría postear, de forma realista?
20. ¿Qué formatos de contenido te gustaría usar como punto de partida? (elegís entre los checkboxes de la sección 2.1: Meme, Infografía, Carrusel, Texto simple, Encuesta, Cita visual, Lista/tips, Comparación, Caso real — podés marcar varios; esto solo precarga tus preferencias, en cada generación puntual podés ajustar qué formato(s) pedir)

**Decisión de diseño:** las respuestas generan un "perfil de marca personal" reutilizable que se usa como contexto en cada prompt de generación de contenido, mensajes y priorización — incluyendo ahora el contenido de personalidad y trayectoria, que le da al output un tono mucho menos genérico que si solo se usara la info de objetivo/rol.

### 8.3 Indicador de progreso

Pediste que el indicador de avance del onboarding siga el estilo de una imagen de referencia, pero no llegó adjunta a este mensaje — si me la pasás lo ajusto exacto. Mientras tanto, la propuesta por defecto (documentada para implementación en `SPEC.md` sección 6) es un **indicador de pasos segmentado tipo wizard**: una barra dividida en 5 segmentos (uno por bloque), donde cada segmento se pinta como completado a medida que el usuario termina ese bloque, el segmento activo se resalta, y los pendientes quedan en gris — con el número/nombre del bloque debajo de cada segmento para que el usuario sepa en qué parte del cuestionario está y cuánto le falta.

---

## 9. Página teórica — conceptos de empleabilidad y bibliografía

Sección nueva del sistema: contenido educativo estático (no generado dinámicamente por IA cada vez, sino curado una vez y mantenido) que explica los conceptos detrás de por qué el sistema funciona como funciona. La idea es que el usuario entienda el fundamento, no solo reciba outputs.

### 9.1 Conceptos a abordar (research de marcos teóricos relevantes)

**Empleabilidad:**
- **CareerEDGE (Dacre Pool & Sewell, 2007):** <cite index="6-1">modelo práctico de empleabilidad para graduados</cite> que combina experiencia laboral, conocimiento de la disciplina, habilidades genéricas, inteligencia emocional, y reflexión sobre el propio desarrollo. Es un buen marco introductorio para explicar "qué es la empleabilidad" más allá de "tener un buen currículum".
- **Employability framework de Hillage & Pollard (1998):** <cite index="3-1">define la empleabilidad como la capacidad de moverse de forma autosuficiente dentro del mercado laboral</cite> — útil para distinguir "conseguir un empleo" de "ser empleable a largo plazo".
- **Career adaptability / Career construction theory (Savickas):** <cite index="7-1">la adaptabilidad de carrera es un recurso psicológico central para navegar transiciones laborales</cite> — relevante para el contenido sobre cómo manejar el proceso de búsqueda en sí, no solo el resultado.
- **Planned Happenstance Learning Theory (Krumboltz):** <cite index="9-1">enfatiza que la adaptabilidad, el networking y la resolución de problemas permiten capitalizar oportunidades no anticipadas</cite> — buen marco para justificar, con base teórica, por qué el networking importa tanto como la búsqueda activa.

**Marca personal:**
- **Self-presentation theory (Goffman, 1956/1959):** <cite index="1-1">la presentación de uno mismo como una performance social, base teórica de todo el concepto de "marca personal"</cite>.
- **Personal Brand Equity:** <cite index="1-1">investigación reciente conecta la marca personal con la resiliencia de carrera y la empleabilidad en mercados laborales inciertos</cite>, y <cite index="5-1">un estudio encontró que el efecto de la marca personal sobre el éxito de carrera está mediado por la empleabilidad percibida</cite> — es decir, la marca personal no funciona "sola", funciona porque mejora cómo te perciben como empleable.

**Networking:**
- **La fuerza de los lazos débiles (Granovetter, 1973):** el hallazgo clásico de que las oportunidades laborales suelen llegar más por conocidos lejanos ("lazos débiles") que por amigos cercanos — la base teórica de por qué vale la pena reactivar contactos antiguos del tracker de networking, no solo hablar con gente cercana.
- **Capital social (Bourdieu):** <cite index="1-1">las estrategias de marca personal fortalecen las redes profesionales y potencian la movilidad de carrera</cite> a través de la acumulación de capital social.

### 9.2 Bibliografía recomendada

| Título | Autor(es) | Tema | Por qué se recomienda |
|---|---|---|---|
| *Never Eat Alone* | Keith Ferrazzi | Networking | <cite index="14-1">Playbook sobre cómo construir y aprovechar relaciones significativas para crear oportunidades y éxito de carrera</cite>; referencia central del módulo de networking. |
| *The Start-Up of You* | Reid Hoffman (cofundador de LinkedIn) y Ben Casnocha | Marca personal / carrera como proyecto propio | <cite index="10-1">Plantea que cada profesional debe verse a sí mismo como un negocio, con marca propia y gestión activa de riesgo</cite> — filosofía de base de todo el proyecto. |
| *Designing Your Life* | Bill Burnett y Dave Evans | Diseño de carrera y vida | Aplica pensamiento de diseño (design thinking) a decisiones de carrera; buen complemento teórico para la sección de objetivo del onboarding. |
| *What Color Is Your Parachute?* | Richard N. Bolles | Búsqueda de empleo (clásico) | Guía histórica de búsqueda de empleo, referencia obligada del género aunque haya que actualizar ejemplos al contexto de 2026. |
| *How to Win Friends and Influence People* | Dale Carnegie | Relaciones interpersonales | Clásico de bajo nivel técnico pero alta relevancia práctica para la redacción de mensajes y conversaciones de networking. |
| Dacre Pool, L., & Sewell, P. (2007) | — | Empleabilidad (paper académico) | "The key to employability: developing a practical model of graduate employability" — fuente del modelo CareerEDGE citado en 9.1. |
| Granovetter, M. (1973) | — | Networking (paper académico) | "The Strength of Weak Ties" — el paper fundacional detrás de la lógica de reactivar contactos "débiles" en el tracker de networking. |
| Hillage, J., & Pollard, E. (1998) | — | Empleabilidad (paper de política pública) | "Employability: developing a framework for policy analysis" — define empleabilidad de forma rigurosa, buena base para el contenido introductorio. |

**Decisión de diseño:** el contenido teórico se guarda como datos estructurados (no como texto suelto), organizado por categoría y con su bibliografía asociada, para que en el futuro sea fácil sumar más conceptos sin rehacer la página. Detalle técnico completo en `SPEC.md` sección 11.

---

## 10. Generalización más allá de trabajos IT

Hoy el sistema (y sobre todo el auditor de perfil y el matching de ofertas) tiene supuestos implícitos de perfil tech (skills tipo "React", "Java", boards curados como Get on Board que son 100% IT). Generalizarlo a cualquier industria implica:

- **No hardcodear categorías de skills ni de industrias en el código.** Hoy nada lo hace explícitamente, pero hay que tener cuidado de que el modelo de datos (`industrias_interes`, `rol_buscado`, etc. en `perfil_marca_personal`) siga siendo texto libre / catálogos configurables, no un enum fijo de roles tech.
- **Fuentes de datos de ofertas específicas de IT (Get on Board) dejan de ser universales.** Para otras industrias, Adzuna y Jooble (generalistas, cubren todos los rubros) pasan a ser las fuentes principales en vez de complementarias, y Get on Board/Torre.ai quedan como fuentes específicas que solo se consultan si el usuario define un perfil tech.
- **Existe un estándar para esto — ESCO:** <cite index="31-1">la clasificación europea ESCO describe 3.039 ocupaciones y 13.939 skills/competencias vinculadas entre sí, en 28 idiomas</cite>, y <cite index="27-1">la Unión Europea está avanzando hacia matchear empleos y candidatos según skills reales en vez de credenciales formales</cite>. No hace falta integrar ESCO como dependencia técnica dura desde el día uno, pero es la referencia correcta si en algún momento se quiere estandarizar el vocabulario de skills/ocupaciones del sistema de forma seria y multi-idioma, en vez de que cada usuario escriba lo que se le ocurra en texto libre.
- **El auditor de perfil ya es agnóstico de industria en su lógica** (headline, about, experiencia, skills, featured, recomendaciones son campos genéricos de cualquier perfil profesional) — lo único específico de IT en el research actual son los ejemplos concretos (ej. "Java, Spring Boot" en la sugerencia de headline de la sección de auditoría real), que son ilustrativos, no una limitación de diseño.
- **El generador de contenido y el mensaje al reclutador tampoco tienen nada hardcodeado de IT** — dependen 100% del onboarding, así que ya generalizan bien.

**Conclusión:** el sistema ya está mayormente preparado para generalizarse, siempre que se evite la tentación de hardcodear vocabulario técnico en el código a medida que se implementa. El único ajuste real de producto es tratar a Get on Board/Torre.ai como fuentes "premium para perfiles tech" en vez de fuentes universales, y asegurarse de que Adzuna/Jooble (que sí son generalistas) tengan prioridad cuando el `rol_buscado` del onboarding no sea de tecnología.

---

## 11. Resumen ejecutivo — el sistema completo

1. **Onboarding** (sección 8): el usuario responde ~20 preguntas en 5 bloques → se genera su perfil de marca personal, objetivo de búsqueda y voz auténtica.
2. **Página teórica** (sección 9): contenido educativo sobre empleabilidad, marca personal y networking, con bibliografía.
3. **Auditor de perfil multi-portal:** checklist que evalúa headline, foto/banner, About, experiencia, skills, featured y recomendaciones para LinkedIn (con research profundo), y principios generales para otros portales que el usuario vaya sumando.
4. **Generador de contenido:** propone posteos alineados a la marca personal, usando ejemplos reales de alto rendimiento como referencia (few-shot) para asegurar calidad, en vez de generar a ciegas.
5. **Dashboard de ofertas + tracker de candidaturas:** trae ofertas de múltiples plataformas y regiones sin pedir keywords ni mostrar de qué fuente vienen, con estrategia de caché para minimizar uso de APIs, y permite pegar un link o texto de una oferta puntual para analizarla.
6. **Módulo de networking:** tracker persistente de contactos con historial de interacciones.
7. **Todo el output es texto para copiar y pegar** — cero automatización de acciones dentro de ninguna plataforma.

7. **Proceso de desarrollo:** el usuario puede pedir cambios o nuevas funcionalidades en cualquier momento anotándolos en `CAMBIOS.md`, que tiene prioridad sobre el roadmap de `PROGRESO.md` — el detalle completo del mecanismo está en `SPEC.md` sección 0.8.

El detalle de implementación (stack, estructura de carpetas, convenciones de código) vive en `SPEC.md`.

---

## 12. Auditoría real del perfil (a partir de capturas compartidas)

Esta sección se va completando con el análisis concreto del perfil real de Juan Sebastián Badone, a medida que se comparten capturas de cada sección. Se evalúa contra los criterios de peso definidos en la sección 4.

### 12.1 Encabezado (foto, banner, headline) — 11/08/2026

| Campo | Estado | Comentario |
|---|---|---|
| Foto de perfil | ✅ OK | Profesional, buena luz, encuadre cara + hombros, fondo neutro. Sin cambios necesarios. |
| Banner | ⚠️ Bien diseñado, pero mal aprovechado a nivel SEO | Lista el stack completo — buena primera impresión visual, pero **el texto del banner no está indexado por el buscador de LinkedIn**. |
| Headline | ❌ Ajuste de alto impacto pendiente | Texto actual: *"Crafting Scalable Backend Architectures & Full-Stack Solutions."* No contiene keywords de stack/rol. **Sugerencia lista para pegar:** `Full Stack Engineer | Java · Spring Boot · React · TypeScript · AWS — Building scalable backend architectures` |
| Ubicación | ✅ OK | Argentina, correcto como filtro. |
| "Open to" activado | ✅ OK | Buena señal para reclutadores. |
| Verificación | ✅ OK | Check de verificado suma confianza. |
| Conexiones | ✅ OK | 500+, cruza el umbral de credibilidad social. |
| Botones | ✅ OK | Bien aprovechado el espacio. |

**Pendiente:** auditar About, Experiencia, Skills, Featured y Recomendaciones a medida que se compartan capturas de esas secciones.

---

## 13. Preguntas abiertas / próximos pasos

- [x] ~~Completar campos del perfil de LinkedIn con más peso.~~
- [x] ~~Investigar sistemas parecidos y definir diferenciación.~~
- [x] ~~Definir fuentes de datos para ofertas laborales sin depender de scraping.~~
- [x] ~~Definir fuentes de datos para contactos de networking.~~
- [x] ~~Diseñar el cuestionario de onboarding de marca personal.~~
- [x] ~~Definir stack técnico (ver `SPEC.md`) — ahora Java Spring + PostgreSQL + Next.js.~~
- [x] ~~Definir cómo se estructura el mensaje inteligente al reclutador.~~
- [x] ~~Research de página teórica y bibliografía.~~
- [x] ~~Research de plataformas por región (LATAM, Europa, resto del mundo).~~
- [x] ~~Analizar la generalización más allá de trabajos IT.~~
- [x] ~~Diseñar filtro de búsqueda por plataforma de origen sin exponer las fuentes técnicas internas.~~
- [x] ~~Diseñar el mecanismo de `CAMBIOS.md` con prioridad sobre el roadmap.~~
- [x] ~~Research de extracción de información de contacto de ofertas vía IA.~~
- [ ] Recibir la imagen de referencia del indicador de progreso del onboarding (sección 8.3) para ajustar el diseño exacto.
- [ ] Diseñar wireframes/UI del dashboard.
- [ ] Empezar el desarrollo del MVP (ver `SPEC.md` y `PROGRESO.md` una vez creado el repo).
- [ ] Auditar About, Experiencia, Skills, Featured y Recomendaciones del perfil real con próximas capturas.
- [ ] Curar la primera tanda de contenido de ejemplo (carruseles/infografías/posts testeados) para alimentar el generador de contenido (sección 8 de `SPEC.md`).

---

## 14. Historial de research (log)

**11/08/2026 — sesión 1:**
- Research inicial de factores de algoritmo de LinkedIn 2026, marco legal, campos del perfil, análisis competitivo. Se definió el principio rector del proyecto.

**11/08/2026 — sesión 2 (research final del MVP original):**
- Fuentes de datos de ofertas y contactos, estructura del mensaje al reclutador, cuestionario de onboarding, stack técnico inicial (Next.js + Supabase).

**11/08/2026 — sesión 3 (auditoría real del perfil):**
- Auditoría del encabezado del perfil real de LinkedIn a partir de una captura compartida.

**11/08/2026 — sesión 4:**
- Se separó el documento único en `RESEARCH.md` y `SPEC.md`.

**11/08/2026 — sesión 5:**
- Research de plataformas de empleo adicionales (Get on Board, Torre.ai, JSearch); se descartaron Computrabajo/Bumeran/ZonaJobs por falta de API oficial.

**11/08/2026 — sesión 6:**
- Diseño del tracker de contactos del módulo de networking.

**11/08/2026 — sesión 7:**
- Diseño del tracker de candidaturas del dashboard de ofertas.

**11/08/2026 — sesión 8 (esta sesión — actualización grande):**
- Research de conceptos de empleabilidad y marca personal (CareerEDGE, employability framework, career adaptability, planned happenstance, self-presentation theory, personal brand equity, lazos débiles de Granovetter) + bibliografía recomendada (sección 9).
- Research de plataformas de empleo por región: EURES para Europa (sin API pública gratuita — limitación documentada), y mapeo de qué fuentes cubren mejor cada región (sección 6.2).
- Se diseñó la estrategia de búsqueda sin keywords manuales, con registro interno de rendimiento, ocultamiento de fuentes al usuario, caché para uso eficiente de recursos, y análisis de ofertas por link/texto pegado (sección 6.4-6.7).
- Research de generalización más allá de IT: se identificó el estándar ESCO como referencia futura, y se definió qué partes del sistema ya son agnósticas de industria y cuáles no (sección 10).
- Se expandió el cuestionario de onboarding con bloques de personalidad, voz auténtica y trayectoria, más el texto de importancia explícita sobre completar el onboarding con dedicación (sección 8).
- Se definió el cambio de stack técnico completo a backend Java Spring Boot + PostgreSQL, frontend Next.js — detalle en `SPEC.md`.

**11/08/2026 — sesión 9:**
- Se distinguió "plataforma de origen" (visible, filtrable) de "fuente técnica interna" (siempre oculta), lo que permite ofrecer un filtro de búsqueda por plataforma (ej. "solo LinkedIn") sin exponer las APIs/agregadores usados — con la limitación honesta documentada de que la cobertura real de "originado en LinkedIn" depende de JSearch y va a ser parcial (sección 6.5 y 6.9).
- Se diseñó el mecanismo de `CAMBIOS.md`: un archivo de backlog de pedidos del usuario con prioridad sobre el roadmap de `PROGRESO.md`, detalle completo en `SPEC.md` sección 0.8.
- Se definió que la información de contacto de cada oferta (cómo postularse/a quién escribirle) se extrae vía análisis semántico de Claude en vez de reglas fijas o scraping de patrones, justamente porque el formato varía mucho entre plataformas y hasta entre avisos individuales (sección 6.10).

**11/08/2026 — sesión 10:**
- Se diseñaron los checkboxes de formato/estilo de contenido (Meme, Infografía, Carrusel, Texto simple, Encuesta, Cita visual, Lista/tips, Comparación, Caso real) que el usuario marca antes de generar contenido, y que determinan de qué categoría de la biblioteca de ejemplos parte el sistema como referencia (sección 2.1). Se documentó el límite honesto de que el sistema genera texto/guía visual, no imágenes reales.
