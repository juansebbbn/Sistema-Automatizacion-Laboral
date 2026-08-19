package com.proyecto.ofertas.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Alta manual de una candidatura, o alta a partir de una oferta ya analizada (SPEC.md sección
 * 9.1, punto 8) — en ese segundo caso el frontend precarga estos campos con lo que ya tiene de
 * la oferta (incluido el resultado del análisis de contacto, sección 9.8).
 */
public record CrearCandidaturaSolicitud(
        @NotBlank String empresa,
        @NotBlank String puesto,
        String plataformaOrigen,
        String urlOferta,
        String modalidad,
        String ubicacion,
        String pais,
        String region,
        String rangoSalarial,
        Integer scoreCompatibilidad,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto
) {
}
