package com.proyecto.teoria.dto;

import com.proyecto.teoria.modelo.Bibliografia;
import java.util.UUID;

public record BibliografiaRespuesta(
        UUID id,
        String tipo,
        String titulo,
        String autor,
        Integer anio,
        String tema,
        String descripcionBreve,
        String url
) {

    public static BibliografiaRespuesta desdeEntidad(Bibliografia bibliografia) {
        return new BibliografiaRespuesta(
                bibliografia.getId(),
                bibliografia.getTipo(),
                bibliografia.getTitulo(),
                bibliografia.getAutor(),
                bibliografia.getAnio(),
                bibliografia.getTema(),
                bibliografia.getDescripcionBreve(),
                bibliografia.getUrl()
        );
    }
}
