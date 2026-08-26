package com.proyecto.claude.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/** Mapea la forma cruda de la respuesta de POST /v1/messages — ver claude-api para el contrato completo. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record RespuestaAnthropicApi(
        String id, List<BloqueContenido> content, @JsonProperty("stop_reason") String stopReason) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record BloqueContenido(String type, String text) {
    }
}
