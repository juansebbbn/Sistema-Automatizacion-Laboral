package com.proyecto.ofertas.dto;

import com.proyecto.ofertas.CandidaturaEvento;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record EventoCandidaturaRespuesta(UUID id, String tipo, LocalDate fecha, String detalle, OffsetDateTime creadoEn) {

    public static EventoCandidaturaRespuesta desdeEntidad(CandidaturaEvento evento) {
        return new EventoCandidaturaRespuesta(evento.getId(), evento.getTipo(), evento.getFecha(),
                evento.getDetalle(), evento.getCreadoEn());
    }
}
