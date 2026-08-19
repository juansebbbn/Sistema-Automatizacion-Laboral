-- Semilla inicial de la biblioteca de ejemplos (SPEC.md sección 8.3). Curaduría manual siguiendo
-- los principios de RESEARCH.md sección 2 (contenido nativo, sin links externos, cierre con
-- pregunta, hook claro) y el catálogo de formatos de la sección 2.1.
--
-- Nota honesta: SPEC.md sección 8.3 pide 5-10 ejemplos por formato; acá se cargan 2 por formato
-- (18 en total) para tener suficiente pie para probar el generador de punta a punta sin bloquear
-- el resto del roadmap en trabajo de curaduría — completar hasta 5-10 por formato queda como
-- pendiente documentado en PROGRESO.md, no como un límite de diseño.

insert into ejemplos_contenido (formato, pilar_contenido, contenido, guia_visual, origen) values

('meme', 'cultura de equipo',
$txt$Nadie te lo dice en la entrevista, pero esto pasa en TODOS los equipos de ingeniería. 😅 ¿A ustedes también les pasó?$txt$,
$txt$Formato de dos paneles apilados verticalmente. Panel superior: foto de una persona tranquila y sonriente frente a una laptop, texto superpuesto arriba: "Yo antes de mergear a producción un viernes a las 18hs". Panel inferior: la misma persona con cara de pánico y el celular sonando, texto superpuesto: "Yo a las 18:05".$txt$,
'curado_manual'),

('meme', 'búsqueda de empleo',
$txt$Si buscaste trabajo en los últimos meses, este es 100% vos. ¿Cuál fue tu versión de esto?$txt$,
$txt$Meme de dos paneles con una imagen reconocible de "expectativa vs realidad". Panel izquierdo (expectativa): persona confiada, texto: "Mandé el CV, seguro me llaman". Panel derecho (realidad): persona revisando el teléfono sin notificaciones, texto: "3 semanas después: silencio total".$txt$,
'curado_manual'),

('infografia', 'arquitectura backend',
$txt$Guardé este mini-checklist en las notas del celular hace dos años y todavía lo uso antes de diseñar cualquier servicio nuevo. Los 5 pasos que sigo antes de escribir la primera línea de código. ¿Ustedes tienen un checklist parecido o van directo al código?$txt$,
$txt$Infografía vertical de 5 secciones numeradas, cada una con un ícono simple: 1) Definir el contrato de la API antes que la implementación, 2) Mapear los casos de error, no solo el camino feliz, 3) Decidir la estrategia de escalado según el tráfico esperado, 4) Elegir el nivel de consistencia de datos necesario, 5) Documentar las decisiones de diseño en un ADR corto. Colores consistentes, tipografía grande y legible en mobile.$txt$,
'curado_manual'),

('infografia', 'aprendizaje continuo',
$txt$Después de 8 años en backend, esto es lo que realmente me sirvió para crecer — y no es lo que dicen los cursos. Va el resumen. ¿Qué agregarían ustedes?$txt$,
$txt$Infografía horizontal tipo timeline con 4 hitos: Año 1-2: dominar los fundamentos, Año 3-4: aprender a leer código ajeno mejor que a escribir el propio, Año 5-6: entender el costo de las decisiones técnicas en el negocio, Año 7+: enseñar es la forma más rápida de consolidar lo que sabés.$txt$,
'curado_manual'),

('carrusel', 'liderazgo técnico',
$txt$Slide 1 (portada): "3 errores que cometí como tech lead primerizo (y cómo los corregí)". Slide 2: "Error 1 — Confundí liderazgo técnico con ser el que más código escribe. Corrección: empecé a medir mi semana por cuánto desbloqueé al equipo, no por cuánto código propio mergeé." Slide 3: "Error 2 — Evitaba dar feedback negativo por miedo a la incomodidad. Corrección: aprendí a separar la persona del problema y dar el feedback en las primeras 48hs." Slide 4: "Error 3 — Tomaba todas las decisiones de arquitectura solo. Corrección: empecé a abrir un RFC corto antes de decisiones grandes." Slide 5 (cierre): "¿Cuál de estos tres te pasó a vos también?"$txt$,
$txt$Carrusel de 5 slides con diseño minimalista: fondo blanco, tipografía grande, un color de acento para resaltar la palabra "Error" y otro para "Corrección". Numeración visible (1, 2, 3) en la esquina de cada slide.$txt$,
'curado_manual'),

('carrusel', 'arquitectura backend',
$txt$Slide 1: "Monolito vs microservicios: la pregunta que me hacen más seguido (y mi respuesta real)". Slide 2: "No es una decisión técnica, es una decisión de tamaño de equipo." Slide 3: "Con menos de 8 personas, un monolito bien modularizado casi siempre gana — menos complejidad operativa." Slide 4: "Los microservicios resuelven un problema de organización, no un problema de performance." Slide 5: "¿En qué etapa está tu equipo hoy?"$txt$,
$txt$Carrusel de 5 slides, paleta de 2 colores, con un ícono de monolito (un solo bloque) vs microservicios (varios bloques conectados) repetido como referencia visual en cada slide.$txt$,
'curado_manual'),

('texto_simple', 'trayectoria profesional',
$txt$Mi primer día como programador profesional rompí el ambiente de producción de la empresa a las 3 horas de haber entrado.

No fue un bug sutil. Fue un DELETE sin WHERE que corrí pensando que estaba en mi base local.

Me acuerdo del silencio en la oficina cuando el Slack empezó a explotar de alertas. Estaba seguro de que me iban a despedir esa misma tarde.

Mi líder técnico de esa época hizo algo que todavía uso como referencia: no preguntó "quién fue", preguntó "qué le faltó al proceso para que esto no pudiera pasar". Esa misma semana armamos un review obligatorio para cualquier operación destructiva en producción.

Nunca me hizo sentir mal por el error. Me hizo sentir responsable de la solución.

¿Cuál fue tu primer gran error profesional, y qué aprendiste de cómo lo manejó tu líder en ese momento?$txt$,
null,
'curado_manual'),

('texto_simple', 'búsqueda de empleo',
$txt$Después de mandar 40 postulaciones sin respuesta, cambié una sola cosa: dejé de aplicar a todo lo que decía "Backend Developer" y empecé a aplicar solo a lo que mencionaba explícitamente los problemas que yo sé resolver.

Menos postulaciones. Más respuestas.

La búsqueda de empleo no es un juego de volumen, es un juego de precisión.

¿Cambiaste de estrategia en algún momento de tu búsqueda? ¿Qué funcionó?$txt$,
null,
'curado_manual'),

('encuesta', 'cultura de equipo',
$txt$¿Qué preferís en tu día a día como desarrollador/a?

🅰️ Bloques largos de foco sin reuniones
🅱️ Reuniones cortas y frecuentes para no perder contexto
🅲️ Depende 100% de la etapa del proyecto
🅳️ Ninguna de las anteriores (comento por qué)

Contame tu opción en los comentarios.$txt$,
null,
'curado_manual'),

('encuesta', 'arquitectura backend',
$txt$Para el equipo de backend de acá 👇

¿Qué criterio pesa más cuando elegís una base de datos para un proyecto nuevo?

🅰️ Consistencia de datos
🅱️ Velocidad de lectura/escritura
🅲️ Familiaridad del equipo con la tecnología
🅳️ Costo de infraestructura

¿Le erré a alguna opción importante? Sumala en los comentarios.$txt$,
null,
'curado_manual'),

('cita_visual', 'aprendizaje continuo',
$txt$Esta frase la tengo pegada arriba del monitor hace años. ¿Cuál es la de ustedes?$txt$,
$txt$Pieza gráfica simple: fondo de un solo color sólido, la frase centrada en tipografía grande y legible: "El código que no entendés todavía es el que más te va a enseñar." Firma pequeña abajo a la derecha.$txt$,
'curado_manual'),

('cita_visual', 'liderazgo técnico',
$txt$La mejor definición de liderazgo técnico que escuché en mucho tiempo. ¿La suscriben?$txt$,
$txt$Fondo neutro (blanco o gris claro), frase centrada en negrita: "Liderar no es tener todas las respuestas — es hacer las preguntas que destraban al equipo." Comillas grandes decorativas de fondo.$txt$,
'curado_manual'),

('lista_tips', 'búsqueda de empleo',
$txt$5 cosas que cambiaría de mi CV si volviera a buscar trabajo hoy:

1. Sacaría la sección de "objetivo profesional" — nadie la lee, y ocupa espacio valioso arriba.
2. Cada bullet de experiencia empezaría con un verbo de resultado, no de tarea.
3. Pondría números en TODO lo que se pueda medir, aunque sea aproximado.
4. Sacaría certificaciones viejas que ya no son relevantes para el rol que busco ahora.
5. Adaptaría el orden de las skills según el aviso puntual, no un orden fijo.

¿Cuál de estas ya la aplicás? ¿Cuál te genera más dudas?$txt$,
null,
'curado_manual'),

('lista_tips', 'arquitectura backend',
$txt$4 señales de que tu API necesita un rediseño (aunque "funcione"):

1. Cada feature nueva requiere tocar 6 archivos que no deberían estar relacionados.
2. El equipo le tiene miedo a un endpoint específico.
3. La documentación quedó desactualizada hace más de 2 releases.
4. Los tests de ese módulo tardan más que todo el resto del sistema junto.

¿Cuál de estas cuatro reconocés en tu proyecto actual?$txt$,
null,
'curado_manual'),

('comparacion', 'trayectoria profesional',
$txt$Cómo pensaba el código hace 5 años vs. cómo lo pienso hoy.

Antes: "¿Cómo hago que esto funcione?"
Hoy: "¿Cómo hago que esto sea fácil de cambiar cuando ya no me acuerde por qué lo escribí así?"

Antes: medía el éxito en líneas de código escritas.
Hoy: lo mido en cuánto tiempo le ahorré a la próxima persona que toque este código.

¿Qué cambió en tu forma de pensar el trabajo en los últimos años?$txt$,
null,
'curado_manual'),

('comparacion', 'cultura de equipo',
$txt$Equipo con miedo al error vs. equipo con cultura de aprendizaje — la diferencia no se nota en el día a día tranquilo, se nota el día que algo se rompe.

Con miedo: se esconde el problema, se busca un culpable, el mismo error se repite en 6 meses.

Con cultura de aprendizaje: se avisa apenas se detecta, se arma un post-mortem sin nombres propios, el proceso mejora y el error no se repite.

¿En cuál de los dos equipos trabajaste más tiempo?$txt$,
null,
'curado_manual'),

('caso_real', 'arquitectura backend',
$txt$El proyecto que más me enseñó no fue el más grande, fue el que peor salió al principio.

Nos pidieron migrar un sistema de facturación que corría hace 8 años sin romper nada del lado del cliente. Subestimé la complejidad: en la primera semana de pruebas encontramos casos borde que nadie en la empresa recordaba por qué existían.

Lo que cambió el resultado no fue escribir mejor código — fue armar un plan de migración en fases, con feature flags, que nos permitió correr el sistema viejo y el nuevo en paralelo durante un mes y comparar resultados automáticamente antes de cortar el viejo.

Terminamos la migración sin un solo incidente visible para el cliente, tres semanas más tarde de lo planeado originalmente — y esa demora terminó siendo la mejor decisión del proyecto.

¿Alguna vez tuvieron que elegir entre cumplir la fecha o hacerlo bien? ¿Qué eligieron?$txt$,
null,
'curado_manual'),

('caso_real', 'liderazgo técnico',
$txt$Heredé un equipo con el burnout más alto que vi en mi carrera. Esto es lo que hicimos en 3 meses para revertirlo.

El diagnóstico inicial fue duro: 4 de 6 personas del equipo estaban buscando trabajo activamente cuando llegué.

Lo primero que hice no fue técnico — fue una ronda de conversaciones 1:1 sin agenda, solo para escuchar. El patrón que apareció: nadie sentía que sus estimaciones se respetaban, y el roadmap cambiaba cada dos semanas sin explicación.

Cambiamos dos cosas concretas: un compromiso de no tocar el sprint una vez arrancado, y una reunión mensual donde el equipo veía el roadmap completo, no solo su próxima tarea.

A los 3 meses, nadie del equipo original se había ido, y dos personas que habían enviado su renuncia la retiraron.

¿Viste o viviste un caso de burnout de equipo que se pudo revertir? ¿Qué funcionó?$txt$,
null,
'curado_manual');
