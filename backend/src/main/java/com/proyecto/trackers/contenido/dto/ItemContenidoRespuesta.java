package com.proyecto.trackers.contenido.dto;

import com.proyecto.trackers.contenido.modelo.ItemContenido;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ItemContenidoRespuesta(
        UUID id,
        String titulo,
        String plataforma,
        String estado,
        String formato,
        LocalDate fechaProgramada,
        LocalDate fechaPublicada,
        String urlPublicado,
        String notasBorrador,
        UUID contactoId,
        String contactoNombre,
        OffsetDateTime actualizadoEn
) {
    public static ItemContenidoRespuesta desdeEntidad(ItemContenido item) {
        return new ItemContenidoRespuesta(
                item.getId(), item.getTitulo(), item.getPlataforma(), item.getEstado(), item.getFormato(),
                item.getFechaProgramada(), item.getFechaPublicada(), item.getUrlPublicado(), item.getNotasBorrador(),
                item.getContacto() != null ? item.getContacto().getId() : null,
                item.getContacto() != null ? item.getContacto().getNombre() : null,
                item.getActualizadoEn()
        );
    }
}
