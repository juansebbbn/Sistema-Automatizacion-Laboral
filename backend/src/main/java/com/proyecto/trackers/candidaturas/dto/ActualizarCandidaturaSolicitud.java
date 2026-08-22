package com.proyecto.trackers.candidaturas.dto;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Update parcial — cada campo null significa "no tocar" (incluye mover de etapa).
 *
 * scoreCompatibilidad/tipoContacto/valorContacto/recomendacionContacto se agregaron para que la
 * tabla estilo Excel del tracker (CAMBIOS.md, 22/08/2026) pueda editar también esos campos: a
 * diferencia del score de alineación de Contacto, `actualizar()` en CandidaturaServicio nunca los
 * recalcula automáticamente después de creada la candidatura (solo se setean una vez, al crear a
 * mano o desde "Analizar oferta"), así que editarlos a mano no se pisa solo en el próximo update.
 */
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
        String notas,
        Integer scoreCompatibilidad,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto
) {
}
