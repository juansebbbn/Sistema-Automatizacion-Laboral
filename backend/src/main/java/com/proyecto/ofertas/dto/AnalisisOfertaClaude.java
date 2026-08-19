package com.proyecto.ofertas.dto;

/** Forma del JSON que se le pide a Claude en el análisis combinado de una oferta (SPEC.md secciones 9.1 y 9.8). */
public record AnalisisOfertaClaude(
        int scoreCompatibilidad,
        String mensajeReclutador,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto
) {
}
