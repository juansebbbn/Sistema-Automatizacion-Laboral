package com.proyecto.contenido.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

/** Lo que tilda/escribe el usuario antes de generar (SPEC.md sección 8.4, paso 1). */
public record GenerarContenidoSolicitud(
        @NotBlank String tema,
        @NotEmpty List<String> formatos
) {
}
