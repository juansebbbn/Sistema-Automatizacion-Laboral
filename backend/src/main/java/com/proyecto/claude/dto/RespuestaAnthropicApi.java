package com.proyecto.claude.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

/** Mapea la forma cruda de la respuesta de POST /v1/messages — ver claude-api para el contrato completo. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record RespuestaAnthropicApi(
        String id, List<BloqueContenido> content, @JsonProperty("stop_reason") String stopReason) {

    /**
     * "content" es polimórfico según "type": para bloques de texto es ignorado acá (se usa
     * "text"); para "web_search_tool_result" es una lista de resultados ({url, title, ...}) en
     * caso de éxito, o un objeto de error ({error_code}) si la búsqueda falló — se mapea como
     * JsonNode crudo y quien lo consuma (AnthropicCliente.generarConBusquedaWeb) decide cómo
     * interpretarlo en vez de modelar acá los dos shapes posibles.
     */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record BloqueContenido(String type, String text, JsonNode content) {
    }
}
