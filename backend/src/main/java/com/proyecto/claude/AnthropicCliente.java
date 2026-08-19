package com.proyecto.claude;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.proyecto.claude.dto.RespuestaAnthropicApi;
import com.proyecto.config.PropiedadesAnthropic;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Cliente de la API de Anthropic (documentacion/SPEC.md sección 3: "llamada exclusivamente
 * desde el backend Java — la API key nunca llega al frontend"). Se usa RestClient síncrono
 * porque cada llamada es puntual (auditor, generador de contenido, análisis de ofertas) — no
 * hace falta reactividad acá, a diferencia de las búsquedas paralelas de ofertas (sección 9.4),
 * que sí van a usar WebClient.
 *
 * Expone dos formas de uso: generarTexto (texto libre) y generarJson (le pide a Claude que
 * responda en JSON siguiendo un schema descrito en el prompt de sistema, y lo parsea). El
 * segundo modo se reutiliza en todos los módulos que necesitan una respuesta estructurada del
 * modelo (evaluación del auditor, extracción de contacto de ofertas, autocrítica del generador
 * de contenido) en vez de repetir el parseo de JSON en cada uno.
 */
@Service
public class AnthropicCliente {

    private static final String VERSION_API = "2023-06-01";

    private final RestClient restClient;
    private final PropiedadesAnthropic propiedades;
    private final ObjectMapper objectMapper;

    public AnthropicCliente(RestClient.Builder restClientBuilder, PropiedadesAnthropic propiedades,
                             ObjectMapper objectMapper) {
        this.restClient = restClientBuilder.baseUrl("https://api.anthropic.com").build();
        this.propiedades = propiedades;
        this.objectMapper = objectMapper;
    }

    public String generarTexto(String promptSistema, String promptUsuario) {
        return generarTexto(promptSistema, promptUsuario, propiedades.maxTokens());
    }

    public String generarTexto(String promptSistema, String promptUsuario, int maxTokens) {
        if (propiedades.apiKey() == null || propiedades.apiKey().isBlank()) {
            throw new ClaudeNoConfiguradoExcepcion(
                    "ANTHROPIC_API_KEY no está configurada — no se puede generar contenido con Claude.");
        }

        Map<String, Object> cuerpo = Map.of(
                "model", propiedades.modelo(),
                "max_tokens", maxTokens,
                "system", promptSistema,
                "messages", List.of(Map.of("role", "user", "content", promptUsuario))
        );

        RespuestaAnthropicApi respuesta = restClient.post()
                .uri("/v1/messages")
                .header("x-api-key", propiedades.apiKey())
                .header("anthropic-version", VERSION_API)
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .body(cuerpo)
                .retrieve()
                .body(RespuestaAnthropicApi.class);

        if (respuesta == null || respuesta.content() == null || respuesta.content().isEmpty()) {
            throw new RespuestaClaudeInvalidaExcepcion("Claude devolvió una respuesta vacía.", null);
        }

        return respuesta.content().get(0).text();
    }

    /**
     * @param promptSistema debe instruir explícitamente el schema JSON esperado — acá no se
     *                       valida el schema, solo que el texto devuelto parsee como JSON válido
     *                       contra tipoRespuesta.
     */
    public <T> T generarJson(String promptSistema, String promptUsuario, Class<T> tipoRespuesta) {
        String texto = generarTexto(promptSistema, promptUsuario);
        String json = extraerJson(texto);
        try {
            return objectMapper.readValue(json, tipoRespuesta);
        } catch (JsonProcessingException excepcion) {
            throw new RespuestaClaudeInvalidaExcepcion(
                    "Claude no devolvió JSON válido: " + texto, excepcion);
        }
    }

    /**
     * Claude a veces envuelve el JSON en un bloque de código markdown (```json ... ```) a pesar
     * de que el prompt le pida no hacerlo — esto lo tolera en vez de fallar por un detalle de
     * formato que no afecta el contenido real de la respuesta.
     */
    static String extraerJson(String texto) {
        String limpio = texto.strip();
        if (limpio.startsWith("```")) {
            int finPrimeraLinea = limpio.indexOf('\n');
            int inicioCuerpo = finPrimeraLinea == -1 ? limpio.length() : finPrimeraLinea + 1;
            int finBloque = limpio.lastIndexOf("```");
            if (finBloque > inicioCuerpo) {
                limpio = limpio.substring(inicioCuerpo, finBloque).strip();
            }
        }
        return limpio;
    }
}
