-- Generador de contenido (SPEC.md sección 8). ejemplos_contenido es la biblioteca few-shot,
-- organizada por formato (filtro de primer nivel) y pilar_contenido (filtro de segundo nivel).
-- posteos_generados guarda cada resultado — una fila por formato pedido en cada generación.
create table ejemplos_contenido (
  id uuid primary key default gen_random_uuid(),
  formato text not null,
  pilar_contenido text,
  contenido text not null,
  guia_visual text,
  origen text not null,             -- 'curado_manual' | 'aprobado_por_usuario'
  metricas_referencia jsonb,
  creado_en timestamptz not null default now()
);

create table posteos_generados (
  id uuid primary key default gen_random_uuid(),
  tema text not null,
  formatos_solicitados text[] not null,
  formato text not null,
  contenido_generado text not null,
  guia_visual_generada text,
  paso_autocritica boolean not null default false,
  estado text not null default 'generado',   -- 'generado' | 'usado' | 'descartado'
  creado_en timestamptz not null default now()
);
