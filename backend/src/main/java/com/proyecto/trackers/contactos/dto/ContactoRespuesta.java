package com.proyecto.trackers.contactos.dto;

import com.proyecto.trackers.contactos.modelo.Contacto;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record ContactoRespuesta(
        UUID id,
        String nombre,
        String contexto,
        String empresa,
        String relacion,
        String etapa,
        LocalDate ultimoContacto,
        String proximaAccion,
        LocalDate proximaAccionFecha,
        String canalPreferido,
        String notas,
        String urlLinkedin,
        Integer scoreAlineacion,
        List<String> tags,
        OffsetDateTime actualizadoEn
) {
    public static ContactoRespuesta desdeEntidad(Contacto c) {
        return new ContactoRespuesta(
                c.getId(), c.getNombre(), c.getContexto(), c.getEmpresa(), c.getRelacion(), c.getEtapa(),
                c.getUltimoContacto(), c.getProximaAccion(), c.getProximaAccionFecha(), c.getCanalPreferido(),
                c.getNotas(), c.getUrlLinkedin(), c.getScoreAlineacion(), c.getTags(), c.getActualizadoEn()
        );
    }
}
