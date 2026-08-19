-- CAMBIOS.md (pedido 19/08/2026): la app deja de ser de un solo usuario. Cada usuario que se
-- registra tiene su propio perfil, auditorías, contenido, contactos, keywords y candidaturas.
--
-- Se agrega usuario_id a cada tabla que hasta ahora asumía "a lo sumo una fila" o "todas las
-- filas son del único usuario". El contenido teórico (conceptos_teoricos/bibliografia) y el
-- caché de ofertas externas (ofertas_cache) siguen siendo globales: no son datos de un usuario
-- puntual. ejemplos_contenido queda con usuario_id NULLABLE: los ejemplos semilla (origen
-- 'curado_manual') siguen siendo NULL = biblioteca compartida entre todos los usuarios, y cada
-- posteo aprobado por un usuario (origen 'aprobado_por_usuario') se guarda con su propio
-- usuario_id, sin mezclarse con la biblioteca de otro.
--
-- El backfill a "el usuario más antiguo" cubre el caso de datos de desarrollo ya cargados antes
-- de esta migración; en una base recién creada estas tablas están vacías y el backfill no hace nada.

alter table perfil_marca_personal add column usuario_id uuid references usuarios(id) on delete cascade;
update perfil_marca_personal set usuario_id = (select id from usuarios order by creado_en asc limit 1)
  where usuario_id is null;
alter table perfil_marca_personal alter column usuario_id set not null;
create unique index perfil_marca_personal_usuario_id_idx on perfil_marca_personal (usuario_id);

alter table auditorias_perfil add column usuario_id uuid references usuarios(id) on delete cascade;
update auditorias_perfil set usuario_id = (select id from usuarios order by creado_en asc limit 1)
  where usuario_id is null;
alter table auditorias_perfil alter column usuario_id set not null;
create index auditorias_perfil_usuario_id_idx on auditorias_perfil (usuario_id);

alter table posteos_generados add column usuario_id uuid references usuarios(id) on delete cascade;
update posteos_generados set usuario_id = (select id from usuarios order by creado_en asc limit 1)
  where usuario_id is null;
alter table posteos_generados alter column usuario_id set not null;
create index posteos_generados_usuario_id_idx on posteos_generados (usuario_id);

-- Nullable a propósito: NULL = ejemplo semilla compartido (ver comentario de arriba).
alter table ejemplos_contenido add column usuario_id uuid references usuarios(id) on delete cascade;
create index ejemplos_contenido_usuario_id_idx on ejemplos_contenido (usuario_id);

alter table contactos_networking add column usuario_id uuid references usuarios(id) on delete cascade;
update contactos_networking set usuario_id = (select id from usuarios order by creado_en asc limit 1)
  where usuario_id is null;
alter table contactos_networking alter column usuario_id set not null;
create index contactos_networking_usuario_id_idx on contactos_networking (usuario_id);

-- El índice único de url_linkedin era global (SPEC.md sección 10.1) — con multi-usuario, dos
-- usuarios distintos pueden tener a la misma persona en su red sin que eso sea un conflicto.
-- Se reemplaza por un índice único (usuario_id, url_linkedin).
drop index contactos_networking_url_linkedin_idx;
create unique index contactos_networking_usuario_url_linkedin_idx
  on contactos_networking (usuario_id, url_linkedin)
  where url_linkedin is not null;

alter table keywords_busqueda add column usuario_id uuid references usuarios(id) on delete cascade;
update keywords_busqueda set usuario_id = (select id from usuarios order by creado_en asc limit 1)
  where usuario_id is null;
alter table keywords_busqueda alter column usuario_id set not null;
create index keywords_busqueda_usuario_id_idx on keywords_busqueda (usuario_id);

alter table candidaturas add column usuario_id uuid references usuarios(id) on delete cascade;
update candidaturas set usuario_id = (select id from usuarios order by creado_en asc limit 1)
  where usuario_id is null;
alter table candidaturas alter column usuario_id set not null;
create index candidaturas_usuario_id_idx on candidaturas (usuario_id);
