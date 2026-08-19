-- Semilla inicial de contenido teórico (SPEC.md sección 11.2 / RESEARCH.md sección 9).
-- Curaduría manual a partir del research ya hecho — no generado por IA. Se usan UUIDs fijos acá
-- (en vez de gen_random_uuid()) para poder referenciarlos desde bibliografia_relacionada sin
-- una segunda pasada.
--
-- Nota honesta: las categorías 'busqueda_estrategica' y 'bienestar_en_la_busqueda' del enum de
-- conceptos_teoricos quedan sin contenido todavía — el research de RESEARCH.md sección 9.1 no
-- cubrió marcos teóricos específicos para esas dos categorías. Se documenta como pendiente de
-- curaduría en PROGRESO.md en vez de inventar contenido para llenar el hueco.

insert into bibliografia (id, tipo, titulo, autor, anio, tema, descripcion_breve, url, orden) values
  ('b1111111-1111-1111-1111-111111111111', 'libro', 'Never Eat Alone', 'Keith Ferrazzi', 2005, 'networking',
   'Playbook sobre cómo construir y cultivar relaciones genuinas para generar oportunidades de carrera — referencia central del módulo de networking.', null, 1),
  ('b2222222-2222-2222-2222-222222222222', 'libro', 'The Start-Up of You', 'Reid Hoffman y Ben Casnocha', 2012, 'marca_personal',
   'Plantea pensar la propia carrera como un producto en desarrollo permanente, con marca propia y gestión activa de riesgo — filosofía de base de este proyecto.', null, 2),
  ('b3333333-3333-3333-3333-333333333333', 'libro', 'Designing Your Life', 'Bill Burnett y Dave Evans', 2016, 'empleabilidad',
   'Aplica herramientas de design thinking a decisiones de carrera y de vida — buen complemento para pensar el objetivo profesional del onboarding.', null, 3),
  ('b4444444-4444-4444-4444-444444444444', 'libro', 'What Color Is Your Parachute?', 'Richard N. Bolles', 1970, 'busqueda_empleo',
   'Clásico histórico de la búsqueda de empleo, referencia obligada del género aunque haya que actualizar ejemplos al mercado laboral actual.', null, 4),
  ('b5555555-5555-5555-5555-555555555555', 'libro', 'How to Win Friends and Influence People', 'Dale Carnegie', 1936, 'networking',
   'Clásico de bajo nivel técnico pero alta relevancia práctica para la redacción de mensajes y conversaciones de networking.', null, 5),
  ('b6666666-6666-6666-6666-666666666666', 'paper', 'The key to employability: developing a practical model of graduate employability', 'Dacre Pool, L. y Sewell, P.', 2007, 'empleabilidad',
   'Paper que introduce el modelo CareerEDGE citado en la sección "Empleabilidad" de esta página.', null, 6),
  ('b7777777-7777-7777-7777-777777777777', 'paper', 'The Strength of Weak Ties', 'Granovetter, M.', 1973, 'networking',
   'El paper fundacional detrás de la lógica de reactivar contactos "débiles" en el tracker de networking.', null, 7),
  ('b8888888-8888-8888-8888-888888888888', 'articulo', 'Employability: developing a framework for policy analysis', 'Hillage, J. y Pollard, E.', 1998, 'empleabilidad',
   'Define la empleabilidad de forma rigurosa como capacidad de moverse de forma autosuficiente dentro del mercado laboral — buena base teórica introductoria.', null, 8);

insert into conceptos_teoricos (categoria, titulo, resumen, contenido_extendido, bibliografia_relacionada, orden) values

  ('empleabilidad', 'CareerEDGE: un modelo práctico de empleabilidad',
   'Modelo de Dacre Pool & Sewell (2007) que entiende la empleabilidad como la combinación de experiencia laboral, conocimiento de la disciplina, habilidades genéricas, inteligencia emocional y reflexión sobre el propio desarrollo.',
   'CareerEDGE propone que "ser empleable" no se reduce a tener un buen currículum: es la suma de Career development learning (aprendizaje sobre el propio desarrollo de carrera), Experience (laboral y de vida), Degree subject knowledge (conocimiento de la disciplina), Generic skills (habilidades transferibles como comunicación o trabajo en equipo) y Emotional intelligence. Estos cinco componentes, cuando se reflexionan activamente, generan autoeficacia, autoestima y autoconfianza — y esa combinación es la que realmente se traduce en empleabilidad percibida. Es un buen marco introductorio para entender por qué este sistema no se limita a optimizar un perfil: onboarding, contenido y networking apuntan a distintos componentes de este mismo modelo.',
   array['b6666666-6666-6666-6666-666666666666']::uuid[], 1),

  ('empleabilidad', 'El framework de empleabilidad de Hillage & Pollard',
   'Define la empleabilidad como la capacidad de moverse de forma autosuficiente dentro del mercado laboral — distinta de simplemente "conseguir un empleo".',
   'Hillage y Pollard (1998) diferencian tener un empleo de ser empleable: lo segundo es una capacidad duradera que combina activos (conocimientos, habilidades, actitudes), la forma de desplegar esos activos, la capacidad de presentarlos a un empleador, y el contexto (personal y del mercado) en el que todo esto ocurre. Este marco es útil para separar dos objetivos que a veces se confunden: "conseguir el próximo trabajo" y "construir una empleabilidad que dure más que ese trabajo puntual" — el segundo es el que este sistema intenta sostener con el tiempo, no solo resolver una búsqueda puntual.',
   array['b8888888-8888-8888-8888-888888888888']::uuid[], 2),

  ('empleabilidad', 'Adaptabilidad de carrera (Savickas)',
   'La adaptabilidad de carrera es un recurso psicológico central para navegar transiciones laborales, más que un rasgo fijo de personalidad.',
   'La Career Construction Theory de Mark Savickas propone que la carrera profesional no es un plan que se ejecuta linealmente, sino una historia que cada persona va construyendo activamente frente a transiciones (cambios de trabajo, de industria, períodos de búsqueda). La adaptabilidad de carrera —la disposición a resolver tareas de desarrollo vocacional, transiciones ocupacionales y traumas del trabajo no anticipados— se puede entrenar. Es un marco útil para pensar el proceso de búsqueda en sí mismo (cómo se atraviesa, no solo el resultado) y conecta directo con por qué este sistema no apura al usuario en el onboarding: la reflexión sobre la propia narrativa profesional es parte del trabajo, no un paso previo descartable.',
   null, 3),

  ('empleabilidad', 'Planned Happenstance: capitalizar lo inesperado',
   'La teoría de John Krumboltz sostiene que la curiosidad, la persistencia, la flexibilidad, el optimismo y la toma de riesgos permiten convertir eventos no planeados en oportunidades de carrera.',
   'Muchas trayectorias profesionales significativas no siguieron un plan lineal, sino que surgieron de encuentros casuales, conversaciones inesperadas o coincidencias. Krumboltz no dice que haya que dejar todo al azar, sino que desarrollar ciertas actitudes (curiosidad para explorar oportunidades nuevas, persistencia frente a obstáculos, flexibilidad para cambiar de actitudes y circunstancias, optimismo frente a oportunidades nuevas, y disposición a tomar riesgos frente a resultados inciertos) multiplica las chances de que esos eventos casuales se conviertan en oportunidades reales. Es la base teórica de por qué el networking importa tanto como la búsqueda activa en este sistema: gran parte de las oportunidades no se buscan directamente, se capitalizan cuando aparecen.',
   null, 4),

  ('marca_personal', 'La presentación de uno mismo como performance social (Goffman)',
   'Erving Goffman describió la interacción social como una actuación: cada persona gestiona activamente cómo se presenta ante los demás según el contexto.',
   'En "La presentación de la persona en la vida cotidiana" (1959), Goffman compara la vida social con una obra de teatro: cada persona tiene un "frente" (front stage) que muestra deliberadamente a su audiencia, y gestiona esa presentación según el contexto y quién esté mirando. Esta idea es la base teórica de todo el concepto de "marca personal": no se trata de "ser falso", sino de reconocer que la forma en que alguien se comunica profesionalmente (en un perfil, en un posteo, en una conversación de networking) es siempre una presentación curada, y que hacerla deliberadamente bien —consistente con quién es la persona realmente— es mejor que dejarla librada al azar.',
   array['b2222222-2222-2222-2222-222222222222']::uuid[], 1),

  ('marca_personal', 'Marca personal y empleabilidad percibida',
   'La marca personal no funciona "sola": investigación reciente sugiere que su efecto sobre el éxito de carrera está mediado por cuánto mejora la empleabilidad percibida por terceros.',
   'Trabajar la marca personal no es un fin en sí mismo — es una palanca que actúa sobre cómo un reclutador, un cliente o un par perciben la empleabilidad de una persona. La investigación sobre "personal brand equity" conecta la marca personal con la resiliencia de carrera en mercados laborales inciertos: quienes tienen una marca profesional clara y consistente están mejor posicionados para atravesar transiciones (cambios de industria, períodos sin empleo, pivots de carrera) porque su valor percibido no depende únicamente del cargo actual. Esta es la razón por la que este sistema trata el onboarding de marca personal como la base de todo lo demás: sin una marca clara, no hay mucho que amplificar.',
   array['b2222222-2222-2222-2222-222222222222']::uuid[], 2),

  ('networking', 'La fuerza de los lazos débiles (Granovetter)',
   'Las oportunidades laborales suelen llegar más por conocidos lejanos ("lazos débiles") que por el círculo cercano — el hallazgo clásico de la sociología de redes.',
   'Mark Granovetter (1973) encontró que la mayoría de las personas consiguen trabajo a través de conocidos con los que tienen contacto poco frecuente, no a través de amigos cercanos. La explicación es estructural: el círculo cercano suele compartir la misma información y las mismas oportunidades que uno ya tiene, mientras que los lazos débiles conectan a redes distintas, con información nueva. Es la base teórica de por qué vale la pena reactivar contactos antiguos del tracker de networking en vez de limitarse a hablar solo con la gente más cercana — un ex-compañero de trabajo de hace tres años puede tener más valor informativo que un amigo íntimo que se mueve en el mismo círculo.',
   array['b7777777-7777-7777-7777-777777777777', 'b1111111-1111-1111-1111-111111111111']::uuid[], 1),

  ('networking', 'Capital social (Bourdieu)',
   'Las redes de relaciones no son solo un canal de información: son un recurso acumulable que Bourdieu llamó "capital social", con valor propio para la movilidad de carrera.',
   'Pierre Bourdieu describió el capital social como el conjunto de recursos, reales o potenciales, ligados a una red duradera de relaciones más o menos institucionalizadas. A diferencia del capital económico o cultural, el capital social se construye y se mantiene activamente: una relación profesional que no se cultiva se deprecia con el tiempo. Pensar el networking en estos términos —como una inversión que se acumula y también se puede perder por abandono— es la justificación teórica de por qué este sistema trackea explícitamente la fecha de última interacción con cada contacto y sugiere cuándo reactivar una relación, en vez de tratar al networking como una lista estática de contactos.',
   null, 2);
