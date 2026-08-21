package com.proyecto.trackers.contenido.dto;

import java.time.LocalDate;
import java.util.UUID;

/** Update parcial — cada campo null significa "no tocar" (incluye mover de estado). */
public record ActualizarItemContenidoSolicitud(
        String titulo,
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
