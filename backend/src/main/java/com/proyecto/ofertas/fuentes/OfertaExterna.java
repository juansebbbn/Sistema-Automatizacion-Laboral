package com.proyecto.ofertas.fuentes;

import java.time.LocalDate;

/**
 * Forma común a la que cada fuente externa mapea sus resultados (documentacion/SPEC.md sección
 * 9.4). "fuenteInterna" nunca sale del backend (sección 9.5); "plataformaOrigen" sí.
 */
public record OfertaExterna(
        String idExterno,
        String empresa,
        String puesto,
        String descripcion,
        String urlOferta,
        String pais,
        String region,
        String modalidad,
        String rangoSalarial,
        LocalDate fechaPublicacion,
        String plataformaOrigen,
        String fuenteInterna
) {
}
