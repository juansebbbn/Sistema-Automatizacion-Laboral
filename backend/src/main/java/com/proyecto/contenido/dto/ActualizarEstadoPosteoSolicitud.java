package com.proyecto.contenido.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Para marcar un posteo como 'usado' (alimenta la biblioteca de ejemplos) o 'descartado' — SPEC.md sección 8.1 punto 4. */
public record ActualizarEstadoPosteoSolicitud(
        @NotBlank @Pattern(regexp = "usado|descartado") String estado
) {
}
