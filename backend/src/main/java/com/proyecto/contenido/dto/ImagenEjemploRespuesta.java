package com.proyecto.contenido.dto;

import com.proyecto.contenido.modelo.ImagenEjemploContenido;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * @param contador cuántas veces ESTE usuario marcó preferencia por esta imagen (me gusta manual +
 *                  posteos con esta imagen que marcó como "usado") — 0 si todavía no marcó ninguna.
 * @param meGusta   true si contador &gt; 0. Se manda calculado para no repetir la comparación en cada
 *                  componente del frontend.
 */
public record ImagenEjemploRespuesta(
        UUID id,
        String formato,
        String mediaType,
        boolean meGusta,
        int contador,
        OffsetDateTime creadoEn
) {

    public static ImagenEjemploRespuesta desdeEntidad(ImagenEjemploContenido imagen, int contadorParaEsteUsuario) {
        return new ImagenEjemploRespuesta(
                imagen.getId(),
                imagen.getFormato(),
                imagen.getMediaType(),
                contadorParaEsteUsuario > 0,
                contadorParaEsteUsuario,
                imagen.getCreadoEn()
        );
    }
}
