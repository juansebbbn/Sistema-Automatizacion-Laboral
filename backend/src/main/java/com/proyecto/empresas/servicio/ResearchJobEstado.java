package com.proyecto.empresas.servicio;

import com.proyecto.empresas.dto.EstadoResearchJob;
import com.proyecto.empresas.dto.ResultadoResearchRespuesta;
import java.util.UUID;

/** Estado mutable-por-reemplazo de un job de research en memoria — ver ResearchJobRegistro. */
record ResearchJobEstado(UUID usuarioId, EstadoResearchJob estado, ResultadoResearchRespuesta resultado, String error) {

    static ResearchJobEstado pendiente(UUID usuarioId) {
        return new ResearchJobEstado(usuarioId, EstadoResearchJob.PENDING, null, null);
    }

    ResearchJobEstado completado(ResultadoResearchRespuesta resultado) {
        return new ResearchJobEstado(usuarioId, EstadoResearchJob.COMPLETADO, resultado, null);
    }

    ResearchJobEstado conError(String mensaje) {
        return new ResearchJobEstado(usuarioId, EstadoResearchJob.ERROR, null, mensaje);
    }
}
