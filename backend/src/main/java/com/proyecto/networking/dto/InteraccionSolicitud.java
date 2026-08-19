package com.proyecto.networking.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record InteraccionSolicitud(
        @NotBlank String tipo,
        LocalDate fecha,
        String detalle
) {
}
