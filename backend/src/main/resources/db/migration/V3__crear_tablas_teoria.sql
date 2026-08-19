-- Página teórica (SPEC.md sección 11): contenido educativo estático, curado una vez y servido
-- desde la base — no generado dinámicamente por IA en cada visita.
create table bibliografia (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,              -- 'libro' | 'paper' | 'articulo'
  titulo text not null,
  autor text,
  anio int,
  tema text,                       -- 'empleabilidad' | 'marca_personal' | 'networking' | 'busqueda_empleo'
  descripcion_breve text,
  url text,
  orden int not null default 0
);

create table conceptos_teoricos (
  id uuid primary key default gen_random_uuid(),
  categoria text not null,         -- 'empleabilidad' | 'marca_personal' | 'networking' | 'busqueda_estrategica' | 'bienestar_en_la_busqueda'
  titulo text not null,
  resumen text not null,
  contenido_extendido text,
  bibliografia_relacionada uuid[],
  orden int not null default 0
);
