package com.proyecto.onboarding.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

/** Bloque 1 — Objetivo (SPEC.md sección 6.2). */
public record Bloque1Request(
        @NotBlank String objetivoPrincipal,
        String rolBuscado,
        List<String> industriasInteres,
        String modalidad,
        String ubicacion,
        List<String> paisesInteres,
        List<String> regionesInteres
) {
}
