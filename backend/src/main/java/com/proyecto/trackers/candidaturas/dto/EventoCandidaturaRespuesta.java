package com.proyecto.trackers.candidaturas.dto;

import com.proyecto.trackers.candidaturas.modelo.EventoCandidatura;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record EventoCandidaturaRespuesta(UUID id, String tipo, LocalDate fecha, String detalle, OffsetDateTime creadoEn) {

    public static EventoCandidaturaRespuesta desdeEntidad(EventoCandidatura evento) {
        return new EventoCandidaturaRespuesta(
                evento.getId(), evento.getTipo(), evento.getFecha(), evento.getDetalle(), evento.getCreadoEn());
    }
}
