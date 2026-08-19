-- Tracker de networking (SPEC.md sección 10.2). Se alimenta del Connections.csv que exporta el
-- propio usuario desde LinkedIn (nunca de scraping) — ver NetworkingServicio para el detalle de
-- cómo se importa sin pisar los datos que el usuario ya haya cargado a mano.
create table contactos_networking (
  id uuid primary key default gen_random_uuid(),

  nombre text not null,
  apellido text,
  posicion_actual text,
  empresa_actual text,
  ubicacion text,
  url_linkedin text,

  primera_conexion date,
  ultima_interaccion date,

  nivel_prioridad text not null default 'sin_evaluar',
  score_alineacion int,
  tipo_contacto text,
  empresa_objetivo boolean not null default false,
  origen_conexion text,

  estado_relacion text not null default 'nueva',
  proxima_accion text,
  fecha_recordatorio date,

  notas text,
  tags text[],

  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- Único índice que importa para el upsert del CSV: evita duplicar la misma persona si se
-- reimporta el archivo (SPEC.md sección 10.1, punto 2 — "sin pisar los datos que el usuario ya
-- haya cargado a mano").
create unique index contactos_networking_url_linkedin_idx
  on contactos_networking (url_linkedin)
  where url_linkedin is not null;

create table interacciones_networking (
  id uuid primary key default gen_random_uuid(),
  contacto_id uuid not null references contactos_networking(id) on delete cascade,

  tipo text not null,
  fecha date not null default current_date,
  detalle text,

  creado_en timestamptz not null default now()
);
