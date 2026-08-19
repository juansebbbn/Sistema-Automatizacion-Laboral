package com.proyecto.teoria.dto;

import java.util.List;
import java.util.UUID;

/** El frontend recibe la bibliografía relacionada ya resuelta (SPEC.md sección 11.3: "mostrando título, autor y una línea de por qué se recomienda"), no una lista de UUIDs sueltos. */
public record ConceptoTeoricoRespuesta(
        UUID id,
        String categoria,
        String titulo,
        String resumen,
        String contenidoExtendido,
        List<BibliografiaRespuesta> bibliografia
) {
}
