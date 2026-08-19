package com.proyecto.auditor.dto;

import jakarta.validation.constraints.NotBlank;

/** Lo que pega/elige el usuario para auditar un campo (SPEC.md sección 7.3, pasos 1-2). */
public record AuditoriaSolicitud(
        @NotBlank String plataforma,
        @NotBlank String campo,
        String contenidoActual
) {
}
