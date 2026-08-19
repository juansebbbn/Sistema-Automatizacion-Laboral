package com.proyecto.networking.dto;

import com.proyecto.networking.InteraccionNetworking;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record InteraccionRespuesta(UUID id, String tipo, LocalDate fecha, String detalle, OffsetDateTime creadoEn) {

    public static InteraccionRespuesta desdeEntidad(InteraccionNetworking interaccion) {
        return new InteraccionRespuesta(
                interaccion.getId(), interaccion.getTipo(), interaccion.getFecha(),
                interaccion.getDetalle(), interaccion.getCreadoEn());
    }
}
