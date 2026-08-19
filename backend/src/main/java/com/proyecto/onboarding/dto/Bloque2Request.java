package com.proyecto.onboarding.dto;

import java.util.List;

/** Bloque 2 — Marca personal (SPEC.md sección 6.2). */
public record Bloque2Request(
        String descripcionUnaFrase,
        List<String> pilaresContenido,
        String tono,
        String logrosDestacados,
        String lineaRoja
) {
}
