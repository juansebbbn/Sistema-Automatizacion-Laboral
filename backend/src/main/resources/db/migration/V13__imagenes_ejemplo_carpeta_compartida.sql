-- Rediseño de las imágenes de ejemplo (CAMBIOS.md, 21/08/2026): en vez de subirse desde la app
-- por usuario, se curan a mano en una carpeta compartida en disco (una por formato) y el backend
-- sincroniza la tabla contra esos archivos. La preferencia de cada usuario por una imagen (me
-- gusta / usada en un posteo que le gustó) es una tabla aparte — no duplica el archivo por
-- usuario, solo la referencia. Datos de desarrollo, sin necesidad de migrar filas existentes.
drop table if exists posteo_generado_imagenes;
drop table if exists imagenes_ejemplo_contenido;

create table imagenes_ejemplo_contenido (
  id uuid primary key default gen_random_uuid(),
  formato text not null,
  ruta_archivo text not null unique,
  media_type text not null,
  creado_en timestamptz not null default now()
);

create index idx_imagenes_ejemplo_formato on imagenes_ejemplo_contenido (formato);

create table posteo_generado_imagenes (
  posteo_generado_id uuid not null references posteos_generados(id) on delete cascade,
  imagen_ejemplo_id uuid not null references imagenes_ejemplo_contenido(id) on delete cascade,
  primary key (posteo_generado_id, imagen_ejemplo_id)
);

create table imagen_ejemplo_preferencias (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  imagen_ejemplo_id uuid not null references imagenes_ejemplo_contenido(id) on delete cascade,
  contador integer not null default 0,
  actualizado_en timestamptz not null default now(),
  unique (usuario_id, imagen_ejemplo_id)
);
