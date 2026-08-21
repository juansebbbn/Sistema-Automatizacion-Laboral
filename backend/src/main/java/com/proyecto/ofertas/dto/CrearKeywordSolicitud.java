package com.proyecto.ofertas.dto;

import jakarta.validation.constraints.NotBlank;

/** Alta manual de una keyword (CAMBIOS.md, 21/08/2026) — a diferencia de las generadas por IA, esta la escribe el usuario. */
public record CrearKeywordSolicitud(@NotBlank String keyword) {
}
