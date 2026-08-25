package com.proyecto.contenido.servicio;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import com.proyecto.contenido.modelo.ImagenEjemploContenido;

/**
 * Selección de imágenes de ejemplo para mandarle a Claude como referencia visual (CAMBIOS.md,
 * 21/08/2026). Ordena primero por la preferencia de ESE usuario puntual (imágenes que ya marcó
 * "me gusta", o que participaron de un posteo que marcó como "usado") y de ahí para atrás por más
 * recientes — un usuario sin preferencias marcadas todavía simplemente ve las imágenes más
 * nuevas de la carpeta compartida. No es un sistema de scoring real (eso queda para más
 * adelante), es la señal más simple posible que ya está disponible hoy.
 */
final class SelectorImagenesEjemplo {

    private SelectorImagenesEjemplo() {
    }

    static List<ImagenEjemploContenido> seleccionarRelevantes(List<ImagenEjemploContenido> imagenes,
                                                                Map<UUID, Integer> preferenciaPorImagen,
                                                                int maximo) {
        return imagenes.stream()
                .sorted(Comparator.comparingInt((ImagenEjemploContenido imagen) ->
                                preferenciaPorImagen.getOrDefault(imagen.getId(), 0))
                        .reversed()
                        .thenComparing(ImagenEjemploContenido::getCreadoEn, Comparator.reverseOrder()))
                .limit(maximo)
                .toList();
    }
}
