package com.proyecto.ofertas.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record EventoCandidaturaSolicitud(@NotBlank String tipo, LocalDate fecha, String detalle) {
}
