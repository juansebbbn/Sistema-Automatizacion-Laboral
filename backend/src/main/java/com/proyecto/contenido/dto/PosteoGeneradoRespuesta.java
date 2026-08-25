package com.proyecto.contenido.dto;

import com.proyecto.contenido.modelo.PosteoGenerado;
import java.time.OffsetDateTime;
import java.util.UUID;

public record PosteoGeneradoRespuesta(
        UUID id,
        String tema,
        String formato,
        String contenidoGenerado,
        String guiaVisualGenerada,
        boolean pasoAutocritica,
        String estado,
        OffsetDateTime creadoEn
) {

    public static PosteoGeneradoRespuesta desdeEntidad(PosteoGenerado posteo) {
        return new PosteoGeneradoRespuesta(
                posteo.getId(),
                posteo.getTema(),
                posteo.getFormato(),
                posteo.getContenidoGenerado(),
                posteo.getGuiaVisualGenerada(),
                posteo.isPasoAutocritica(),
                posteo.getEstado(),
                posteo.getCreadoEn()
        );
    }
}
