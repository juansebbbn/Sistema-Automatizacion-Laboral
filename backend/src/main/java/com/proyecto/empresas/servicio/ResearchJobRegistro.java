package com.proyecto.empresas.servicio;

import com.proyecto.empresas.dto.ResultadoResearchRespuesta;
import com.proyecto.empresas.excepcion.ResearchJobNoEncontradoExcepcion;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Registro en memoria de jobs de research (POST /api/empresas/research → PENDING; se completa
 * cuando termina el @Async de EmpresaResearchEjecutor). En memoria por elección deliberada — el
 * job es un estado transitorio de segundos, no necesita sobrevivir un restart del backend; lo que
 * sí queda persistido para trazabilidad histórica es el ResearchSnapshot una vez que el research
 * termina (ver EmpresaResearchEjecutor). Si esto se despliega detrás de más de una instancia del
 * backend en el futuro, este registro tendría que pasar a compartido (Redis, tabla), pero no hace
 * falta hoy.
 */
@Component
class ResearchJobRegistro {

    private final Map<UUID, ResearchJobEstado> trabajos = new ConcurrentHashMap<>();

    UUID crear(UUID usuarioId) {
        UUID jobId = UUID.randomUUID();
        trabajos.put(jobId, ResearchJobEstado.pendiente(usuarioId));
        return jobId;
    }

    void completar(UUID jobId, ResultadoResearchRespuesta resultado) {
        trabajos.computeIfPresent(jobId, (id, estado) -> estado.completado(resultado));
    }

    void marcarError(UUID jobId, String mensaje) {
        trabajos.computeIfPresent(jobId, (id, estado) -> estado.conError(mensaje));
    }

    ResearchJobEstado obtener(UUID jobId, UUID usuarioId) {
        ResearchJobEstado estado = trabajos.get(jobId);
        if (estado == null || !estado.usuarioId().equals(usuarioId)) {
            throw new ResearchJobNoEncontradoExcepcion("No existe un job de research con id " + jobId);
        }
        return estado;
    }
}
