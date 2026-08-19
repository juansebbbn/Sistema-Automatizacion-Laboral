package com.proyecto.ofertas.dto;

import com.proyecto.ofertas.Candidatura;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

/** fuente_interna NUNCA se expone acá (documentacion/SPEC.md sección 9.5) — solo plataforma_origen. */
public record CandidaturaRespuesta(
        UUID id,
        String empresa,
        String puesto,
        String plataformaOrigen,
        String urlOferta,
        String modalidad,
        String ubicacion,
        String pais,
        String region,
        String rangoSalarial,
        Integer scoreCompatibilidad,
        String estado,
        String etapaActual,
        String nivelInteres,
        LocalDate fechaPostulacion,
        OffsetDateTime fechaUltimaActualizacion,
        LocalDate fechaProximoPaso,
        UUID contactoId,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto,
        String mensajeEnviado,
        String cvVersion,
        String notas
) {

    public static CandidaturaRespuesta desdeEntidad(Candidatura c) {
        return new CandidaturaRespuesta(
                c.getId(), c.getEmpresa(), c.getPuesto(), c.getPlataformaOrigen(), c.getUrlOferta(),
                c.getModalidad(), c.getUbicacion(), c.getPais(), c.getRegion(), c.getRangoSalarial(),
                c.getScoreCompatibilidad(), c.getEstado(), c.getEtapaActual(), c.getNivelInteres(),
                c.getFechaPostulacion(), c.getFechaUltimaActualizacion(), c.getFechaProximoPaso(),
                c.getContacto() != null ? c.getContacto().getId() : null,
                c.getTipoContacto(), c.getValorContacto(), c.getRecomendacionContacto(),
                c.getMensajeEnviado(), c.getCvVersion(), c.getNotas()
        );
    }
}
