package com.proyecto.ofertas.dto;

import java.time.LocalDate;
import java.util.UUID;

public record ActualizarCandidaturaSolicitud(
        String estado,
        String etapaActual,
        String nivelInteres,
        LocalDate fechaPostulacion,
        LocalDate fechaProximoPaso,
        UUID contactoId,
        String mensajeEnviado,
        String cvVersion,
        String notas
) {
}
