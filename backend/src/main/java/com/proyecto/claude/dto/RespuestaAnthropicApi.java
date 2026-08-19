package com.proyecto.claude.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/** Mapea la forma cruda de la respuesta de POST /v1/messages — ver claude-api para el contrato completo. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record RespuestaAnthropicApi(String id, List<BloqueContenido> content) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record BloqueContenido(String type, String text) {
    }
}
