package com.proyecto.trackers.candidaturas.dto;

import java.time.LocalDate;
import java.util.UUID;

/** Update parcial — cada campo null significa "no tocar" (incluye mover de etapa). */
public record ActualizarCandidaturaSolicitud(
        String empresa,
        String puesto,
        String fuente,
        String etapa,
        LocalDate fechaAplicacion,
        String proximaAccion,
        LocalDate proximaAccionFecha,
        String salarioRango,
        String urlOferta,
        UUID contactoId,
        String notas
) {
}
