-- Biblioteca de imágenes de ejemplo curadas por el usuario (CAMBIOS.md, 21/08/2026) — el
-- refactor del generador de contenido: además del few-shot de texto ya existente
-- (ejemplos_contenido), el usuario cura imágenes reales por formato que se le mandan a Claude
-- como referencia visual al generar. veces_usada_en_posteo_gustado es la semilla de un futuro
-- sistema de scoring (todavía no implementado): cada vez que un posteo generado con esa imagen
-- se marca "usado", el contador sube, para que con el tiempo el selector empiece a preferir las
-- imágenes que efectivamente acompañaron contenido que al usuario le gustó.
create table imagenes_ejemplo_contenido (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  formato text not null,
  pilar_contenido text,
  ruta_archivo text not null,
  media_type text not null,
  veces_usada_en_posteo_gustado integer not null default 0,
  creado_en timestamptz not null default now()
);

create index idx_imagenes_ejemplo_formato_usuario on imagenes_ejemplo_contenido (formato, usuario_id);

-- Qué imágenes participaron de cada generación puntual — permite, al marcar el posteo como
-- "usado", encontrar qué imágenes sumar al contador de arriba.
create table posteo_generado_imagenes (
  posteo_generado_id uuid not null references posteos_generados(id) on delete cascade,
  imagen_ejemplo_id uuid not null references imagenes_ejemplo_contenido(id) on delete cascade,
  primary key (posteo_generado_id, imagen_ejemplo_id)
);
