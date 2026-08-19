package com.proyecto.contenido.dto;

/** Forma del JSON del paso de autocrítica (SPEC.md sección 8.1, punto 3) — ver ContenidoServicio. */
public record AutocriticaClaude(boolean aprobado, String observaciones) {
}
