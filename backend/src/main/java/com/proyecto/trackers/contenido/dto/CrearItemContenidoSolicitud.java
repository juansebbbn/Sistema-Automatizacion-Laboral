package com.proyecto.trackers.contenido.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.util.UUID;

public record CrearItemContenidoSolicitud(
        @NotBlank String titulo,
        String plataforma,
        String estado,
        String formato,
        LocalDate fechaProgramada,
        LocalDate fechaPublicada,
        String urlPublicado,
        String notasBorrador,
        UUID contactoId
) {
}
