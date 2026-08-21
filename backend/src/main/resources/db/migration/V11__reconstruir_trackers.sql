-- CAMBIOS.md (20/08/2026): rediseño de los tres trackers (contactos, candidaturas, contenido)
-- con un modelo de datos y vocabulario de etapas unificado. Se reemplazan por completo las
-- tablas viejas de contactos/candidaturas — sin migración de datos: es data de desarrollo, se
-- limpia al cierre de cada sesión (ver documentacion/PROGRESO.md), no hay usuarios reales todavía.
-- El módulo de Ofertas (búsqueda externa + keywords) NO se toca — sigue usando ofertas_cache,
-- keywords_busqueda y keywords_rendimiento tal cual.

drop table if exists candidaturas_eventos;
drop table if exists candidaturas;
drop table if exists interacciones_networking;
drop table if exists contactos_networking;

-- Tracker 1: Contactos. Reemplaza a contactos_networking — mismo espíritu (alimentado por el
-- Connections.csv de LinkedIn, ver ImportadorConnectionsCsv) pero con el vocabulario de "etapa"
-- de embudo de networking (objetivo → contactado → en_conversacion → activo/dormido) en vez del
-- viejo "estado_relacion" librede.
create table tracker_contactos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,

  nombre text not null,
  contexto text,                  -- dónde nos conocimos
  empresa text,                   -- empresa o rubro
  relacion text,                  -- ex_companero | referido | contacto_frio | mentor | otro
  etapa text not null default 'objetivo',  -- objetivo | contactado | en_conversacion | activo | dormido

  ultimo_contacto date,
  proxima_accion text,
  proxima_accion_fecha date,
  canal_preferido text,           -- email | linkedin | whatsapp | otro
  notas text,

  -- Capa IA sobre el tracker (CAMBIOS.md 20/08/2026 — se mantiene del módulo viejo):
  url_linkedin text,              -- clave de upsert al reimportar el CSV
  score_alineacion int,
  tags text[],

  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index tracker_contactos_usuario_id_idx on tracker_contactos (usuario_id);
create unique index tracker_contactos_usuario_url_linkedin_idx
  on tracker_contactos (usuario_id, url_linkedin)
  where url_linkedin is not null;

create table tracker_contactos_interacciones (
  id uuid primary key default gen_random_uuid(),
  contacto_id uuid not null references tracker_contactos(id) on delete cascade,

  tipo text not null,
  fecha date not null default current_date,
  detalle text,

  creado_en timestamptz not null default now()
);

-- Tracker 2: Candidaturas. Reemplaza a "candidaturas" — etapas de proceso de selección en vez
-- del embudo de aplicación viejo, y se agrega "fuente" explícita (SPEC del pedido). Sigue
-- pudiendo nacer de un análisis de oferta (score_compatibilidad y datos de contacto quedan NULL
-- si la candidatura se crea a mano).
create table tracker_candidaturas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,

  empresa text not null,
  puesto text not null,
  fuente text,                    -- linkedin | referido | web_empresa | otro
  etapa text not null default 'aplicado',  -- aplicado | primera_entrevista | tecnica | final | oferta | rechazo

  fecha_aplicacion date,
  proxima_accion text,
  proxima_accion_fecha date,
  salario_rango text,
  url_oferta text,

  contacto_id uuid references tracker_contactos(id) on delete set null,
  notas text,

  -- Capa IA (se completa solo cuando la candidatura nace de "Analizar oferta" en el módulo de Ofertas):
  score_compatibilidad int,
  tipo_contacto text,
  valor_contacto text,
  recomendacion_contacto text,

  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index tracker_candidaturas_usuario_id_idx on tracker_candidaturas (usuario_id);
create index tracker_candidaturas_contacto_id_idx on tracker_candidaturas (contacto_id);

create table tracker_candidaturas_eventos (
  id uuid primary key default gen_random_uuid(),
  candidatura_id uuid not null references tracker_candidaturas(id) on delete cascade,

  tipo text not null,
  fecha date not null default current_date,
  detalle text,

  creado_en timestamptz not null default now()
);

-- Tracker 3: Contenido que posteamos — calendario editorial, nuevo (no reemplaza nada: el
-- generador de contenido con IA sigue siendo un módulo aparte, "posteos_generados", que sigue
-- existiendo para producir borradores; este tracker es el seguimiento del proceso de publicación).
create table tracker_contenido (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,

  titulo text not null,
  plataforma text,                -- linkedin | twitter_x | blog | newsletter | otro
  estado text not null default 'idea',  -- idea | borrador | en_revision | programado | publicado
  formato text,                   -- texto | video | carrusel | imagen

  fecha_programada date,
  fecha_publicada date,
  url_publicado text,
  notas_borrador text,

  contacto_id uuid references tracker_contactos(id) on delete set null,

  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index tracker_contenido_usuario_id_idx on tracker_contenido (usuario_id);
