-- Módulo "Empresas" (research automático con Claude + CRM básico de contactos/interacciones).
--
-- empresas_contactos e empresas_interacciones se nombran así (no "contactos"/"interacciones" a
-- secas) para no chocar conceptualmente con tracker_contactos (la red de networking personal del
-- usuario, módulo aparte) — acá "contacto" es una persona puntual dentro de una empresa del CRM.
--
-- empresas_research_snapshots.empresa_id es NULLABLE a propósito: el research de una empresa
-- nueva se dispara ANTES de que exista la fila en "empresas" (el usuario confirma/edita y recién
-- ahí se guarda, SPEC del módulo sección 2.6) — el snapshot queda "huérfano" hasta que
-- POST /api/empresas lo linkea pasando su id. Por eso lleva su propio usuario_id (no se puede
-- derivar de una empresa que todavía no existe) para que el research de un usuario nunca sea
-- visible/linkeable por otro.
create table empresas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,

  razon_social text not null,
  cuit text,
  sitio_web text,
  rubro text,
  tamanio_estimado text,
  ubicacion text,
  facturacion_estimada text,
  empleados_estimado text,
  linkedin_url text,

  fecha_ultimo_research timestamptz,

  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index empresas_usuario_id_idx on empresas (usuario_id);

create table empresas_contactos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,

  nombre text not null,
  cargo text,
  email text,
  telefono text,
  linkedin_url text,

  creado_en timestamptz not null default now()
);

create index empresas_contactos_empresa_id_idx on empresas_contactos (empresa_id);

create table empresas_interacciones (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  contacto_id uuid references empresas_contactos(id) on delete set null,

  tipo text not null,              -- 'LLAMADA' | 'EMAIL' | 'REUNION' | 'NOTA'
  fecha timestamptz not null default now(),
  responsable text not null,
  resumen text not null,
  proximo_paso text,
  fecha_proximo_paso timestamptz,

  creado_en timestamptz not null default now()
);

create index empresas_interacciones_empresa_id_idx on empresas_interacciones (empresa_id);
create index empresas_interacciones_fecha_idx on empresas_interacciones (fecha);

create table empresas_research_snapshots (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  empresa_id uuid references empresas(id) on delete set null,

  nombre_buscado text not null,    -- lo que se ingresó para investigar (nombre o URL)
  fecha timestamptz not null default now(),
  datos_json jsonb not null,
  fuentes_consultadas jsonb,

  creado_en timestamptz not null default now()
);

create index empresas_research_snapshots_usuario_id_idx on empresas_research_snapshots (usuario_id);
create index empresas_research_snapshots_empresa_id_idx on empresas_research_snapshots (empresa_id);
