package com.proyecto.trackers.contactos.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record InteraccionSolicitud(
        @NotBlank String tipo,
        LocalDate fecha,
        String detalle
) {
}
