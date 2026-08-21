package com.proyecto.trackers.candidaturas.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record EventoCandidaturaSolicitud(
        @NotBlank String tipo,
        LocalDate fecha,
        String detalle
) {
}
