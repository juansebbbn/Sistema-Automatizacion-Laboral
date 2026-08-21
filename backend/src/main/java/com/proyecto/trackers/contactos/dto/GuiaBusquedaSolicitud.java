package com.proyecto.trackers.contactos.dto;

import jakarta.validation.constraints.NotBlank;

/** Contexto libre de a quién quiere encontrar el usuario (SPEC.md sección 10.1, punto 5). */
public record GuiaBusquedaSolicitud(@NotBlank String contexto) {
}
