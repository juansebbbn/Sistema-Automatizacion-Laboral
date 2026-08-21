package com.proyecto.trackers.candidaturas.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.util.UUID;

public record CrearCandidaturaSolicitud(
        @NotBlank String empresa,
        @NotBlank String puesto,
        String fuente,
        String etapa,
        LocalDate fechaAplicacion,
        String proximaAccion,
        LocalDate proximaAccionFecha,
        String salarioRango,
        String urlOferta,
        UUID contactoId,
        String notas,
        // Se completan solo cuando la candidatura nace de "Analizar oferta" (módulo Ofertas).
        Integer scoreCompatibilidad,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto
) {
}
