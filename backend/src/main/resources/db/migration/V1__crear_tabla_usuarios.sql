-- Tabla de usuario único (SPEC.md sección 3): la app es de uso personal, así que esta tabla
-- solo va a tener una fila. La contraseña se guarda hasheada con BCrypt, nunca en texto plano.
create extension if not exists pgcrypto;

create table usuarios (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  creado_en timestamptz not null default now()
);
