-- Auditor de perfil multi-plataforma (SPEC.md sección 7). Cada corrida queda como una fila
-- nueva (nunca se pisa la anterior) para tener historial de cómo fue mejorando el perfil real
-- del usuario — ver SPEC.md sección 7.3, punto "repetible en cualquier momento".
create table auditorias_perfil (
  id uuid primary key default gen_random_uuid(),
  plataforma text not null,        -- 'linkedin' | 'getonboard' | 'torre' | 'otro'
  campo text not null,             -- 'headline' | 'foto' | 'banner' | 'about' | 'experiencia' | 'skills' | 'featured' | 'recomendaciones' | otro según plataforma
  contenido_actual text,
  estado text not null,            -- 'ok' | 'ajuste_sugerido' (el valor 'sin_evaluar' de SPEC.md
                                    -- sección 7.2 describe un campo sin ninguna fila todavía —
                                    -- no se persiste, lo infiere el frontend por ausencia de historial)
  sugerencia text,
  comentario text,
  fecha_auditoria timestamptz not null default now()
);
