-- Perfil de marca personal (SPEC.md sección 6.4). Es la base de todo el sistema: el resto de
-- los módulos (auditor, generador de contenido, keywords de ofertas) usan este perfil como
-- contexto. Al ser una app de un solo usuario, esta tabla va a tener una única fila (igual que
-- "usuarios"), creada progresivamente a medida que se completa el wizard de 5 bloques.
create table perfil_marca_personal (
  id uuid primary key default gen_random_uuid(),

  -- Bloque 1: objetivo
  objetivo_principal text not null,
  rol_buscado text,
  industrias_interes text[],
  modalidad text,                 -- 'remoto' | 'hibrido' | 'presencial'
  ubicacion text,
  paises_interes text[],
  regiones_interes text[],        -- 'latam' | 'europa' | 'norteamerica' | 'asia' | 'global'

  -- Bloque 2: marca personal
  descripcion_una_frase text,
  pilares_contenido text[],
  tono text,                      -- 'casual' | 'formal' | 'tecnico' | 'inspiracional'
  logros_destacados text,
  linea_roja text,

  -- Bloque 3: personalidad y voz auténtica
  diferenciador text,
  anecdota_profesional text,
  valores_no_negociables text[],
  tres_palabras text[],
  referente_profesional text,
  interes_personal text,

  -- Bloque 4: trayectoria y contexto
  primer_trabajo_relevante text,
  percepcion_a_desmentir text,
  certificaciones_estudios text,

  -- Bloque 5: ritmo y formato
  frecuencia_posteo_semanal int,
  formatos_preferidos text[],     -- subconjunto de: meme, infografia, carrusel, texto_simple,
                                   -- encuesta, cita_visual, lista_tips, comparacion, caso_real

  -- Progreso del onboarding (indicador de la sección 6.3): guarda el bloque más alto ya
  -- guardado, no un contador ciego — así que volver a editar un bloque anterior no lo hace bajar.
  bloques_completados int not null default 0,

  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
