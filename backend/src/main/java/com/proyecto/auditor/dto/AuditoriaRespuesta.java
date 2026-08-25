package com.proyecto.auditor.dto;

import com.proyecto.auditor.modelo.AuditoriaPerfil;
import java.time.OffsetDateTime;
import java.util.UUID;

public record AuditoriaRespuesta(
        UUID id,
        String plataforma,
        String campo,
        String contenidoActual,
        String estado,
        String sugerencia,
        String comentario,
        OffsetDateTime fechaAuditoria
) {

    public static AuditoriaRespuesta desdeEntidad(AuditoriaPerfil auditoria) {
        return new AuditoriaRespuesta(
                auditoria.getId(),
                auditoria.getPlataforma(),
                auditoria.getCampo(),
                auditoria.getContenidoActual(),
                auditoria.getEstado(),
                auditoria.getSugerencia(),
                auditoria.getComentario(),
                auditoria.getFechaAuditoria()
        );
    }
}
