package com.proyecto.onboarding.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;

/** Bloque 5 — Ritmo y formato (SPEC.md sección 6.2). */
public record Bloque5Request(
        @Min(0) @Max(14) Integer frecuenciaPosteoSemanal,
        List<String> formatosPreferidos
) {
}
