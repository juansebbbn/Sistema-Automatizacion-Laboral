package com.proyecto.trackers.contactos.dto;

import com.proyecto.trackers.contactos.modelo.InteraccionContacto;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record InteraccionRespuesta(UUID id, String tipo, LocalDate fecha, String detalle, OffsetDateTime creadoEn) {

    public static InteraccionRespuesta desdeEntidad(InteraccionContacto interaccion) {
        return new InteraccionRespuesta(
                interaccion.getId(), interaccion.getTipo(), interaccion.getFecha(),
                interaccion.getDetalle(), interaccion.getCreadoEn());
    }
}
