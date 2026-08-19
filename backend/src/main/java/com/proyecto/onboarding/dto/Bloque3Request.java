package com.proyecto.onboarding.dto;

import java.util.List;

/** Bloque 3 — Personalidad y voz auténtica (SPEC.md sección 6.2). */
public record Bloque3Request(
        String diferenciador,
        String anecdotaProfesional,
        List<String> valoresNoNegociables,
        List<String> tresPalabras,
        String referenteProfesional,
        String interesPersonal
) {
}
