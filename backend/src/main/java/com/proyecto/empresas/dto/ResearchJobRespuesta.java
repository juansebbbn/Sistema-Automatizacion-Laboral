package com.proyecto.empresas.dto;

import java.util.UUID;

public record ResearchJobRespuesta(UUID jobId, EstadoResearchJob estado, ResultadoResearchRespuesta resultado, String error) {
}
