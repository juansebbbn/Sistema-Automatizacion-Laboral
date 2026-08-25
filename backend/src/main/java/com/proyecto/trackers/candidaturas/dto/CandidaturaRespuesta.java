package com.proyecto.trackers.candidaturas.dto;

import com.proyecto.trackers.candidaturas.modelo.Candidatura;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record CandidaturaRespuesta(
        UUID id,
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
        String contactoNombre,
        String notas,
        Integer scoreCompatibilidad,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto,
        OffsetDateTime actualizadoEn
) {
    public static CandidaturaRespuesta desdeEntidad(Candidatura c) {
        return new CandidaturaRespuesta(
                c.getId(), c.getEmpresa(), c.getPuesto(), c.getFuente(), c.getEtapa(),
                c.getFechaAplicacion(), c.getProximaAccion(), c.getProximaAccionFecha(),
                c.getSalarioRango(), c.getUrlOferta(),
                c.getContacto() != null ? c.getContacto().getId() : null,
                c.getContacto() != null ? c.getContacto().getNombre() : null,
                c.getNotas(), c.getScoreCompatibilidad(), c.getTipoContacto(),
                c.getValorContacto(), c.getRecomendacionContacto(), c.getActualizadoEn()
        );
    }
}
