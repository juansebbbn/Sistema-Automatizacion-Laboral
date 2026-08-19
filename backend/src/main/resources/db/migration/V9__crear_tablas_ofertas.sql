-- Dashboard de ofertas + tracker de candidaturas (SPEC.md sección 9). Último módulo del roadmap
-- — el que integra fuentes externas, por eso su modelo de datos separa explícitamente lo que se
-- expone al frontend (plataforma_origen) de lo que nunca se expone (fuente_interna, sección 9.5).

create table keywords_busqueda (
  id uuid primary key default gen_random_uuid(),
  keyword text not null,
  origen text,                     -- 'rol_buscado' | 'industria_interes' | 'pilar_contenido' | 'skill_detectada'
  activa boolean not null default true,
  creado_en timestamptz not null default now()
);

create table keywords_rendimiento (
  id uuid primary key default gen_random_uuid(),
  keyword_id uuid references keywords_busqueda(id) on delete cascade,
  fuente_interna text not null,
  region text,
  pais text,
  cantidad_resultados int not null default 0,
  cantidad_relevantes int not null default 0,
  fecha_busqueda timestamptz not null default now()
);

create table ofertas_cache (
  id uuid primary key default gen_random_uuid(),
  hash_busqueda text not null,
  fuente_interna text not null,
  plataforma_origen text,
  id_externo text,
  empresa text,
  puesto text,
  descripcion text,
  url_oferta text,
  pais text,
  region text,
  modalidad text,
  rango_salarial text,
  fecha_publicacion date,
  fecha_cacheado timestamptz not null default now()
);

create index ofertas_cache_hash_busqueda_idx on ofertas_cache (hash_busqueda);

create table candidaturas (
  id uuid primary key default gen_random_uuid(),

  empresa text not null,
  puesto text not null,
  fuente_interna text,
  plataforma_origen text,
  url_oferta text,
  modalidad text,
  ubicacion text,
  pais text,
  region text,
  rango_salarial text,
  score_compatibilidad int,

  estado text not null default 'guardada', -- 'guardada' | 'postulado' | 'en_proceso' | 'entrevista' | 'oferta_recibida' | 'rechazado' | 'retirado' | 'aceptado'
  etapa_actual text,
  nivel_interes text not null default 'sin_evaluar',

  fecha_postulacion date,
  fecha_ultima_actualizacion timestamptz not null default now(),
  fecha_proximo_paso date,

  contacto_id uuid references contactos_networking(id),

  tipo_contacto text,
  valor_contacto text,
  recomendacion_contacto text,

  mensaje_enviado text,
  cv_version text,

  notas text,

  creado_en timestamptz not null default now()
);

create table candidaturas_eventos (
  id uuid primary key default gen_random_uuid(),
  candidatura_id uuid not null references candidaturas(id) on delete cascade,

  tipo text not null,             -- 'postulacion_enviada' | 'respuesta_recibida' | 'entrevista_agendada' | 'entrevista_realizada' | 'oferta_recibida' | 'rechazo_recibido' | 'nota_manual'
  fecha date not null default current_date,
  detalle text,

  creado_en timestamptz not null default now()
);
