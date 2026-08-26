package com.proyecto.claude.cliente;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.proyecto.claude.dto.RespuestaAnthropicApi;
import com.proyecto.config.PropiedadesAnthropic;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import com.proyecto.claude.excepcion.ClaudeNoConfiguradoExcepcion;
import com.proyecto.claude.excepcion.RespuestaClaudeInvalidaExcepcion;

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

    private static final Logger log = LoggerFactory.getLogger(AnthropicCliente.class);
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
        return enviarMensaje(promptSistema, promptUsuario, maxTokens);
    }

    /**
     * @param promptSistema debe instruir explícitamente el schema JSON esperado — acá no se
     *                       valida el schema, solo que el texto devuelto parsee como JSON válido
     *                       contra tipoRespuesta.
     */
    public <T> T generarJson(String promptSistema, String promptUsuario, Class<T> tipoRespuesta) {
        return parsearJson(generarTexto(promptSistema, promptUsuario), tipoRespuesta);
    }

    /** Una imagen adjunta a un mensaje — ver {@link #generarJsonConImagenes}. */
    public record ImagenAdjunta(byte[] datos, String mediaType) {
    }

    /**
     * Igual que {@link #generarJson}, pero le manda imágenes reales a Claude como referencia
     * visual además del texto (generador de contenido, CAMBIOS.md 21/08/2026 — biblioteca de
     * imágenes de ejemplo curadas por el usuario). Las imágenes van antes del texto en el mensaje,
     * como recomienda la documentación de la API de Anthropic para que el modelo las tenga en
     * cuenta al leer el texto que las referencia.
     */
    public <T> T generarJsonConImagenes(String promptSistema, String promptUsuario,
                                         List<ImagenAdjunta> imagenes, Class<T> tipoRespuesta) {
        List<Map<String, Object>> bloques = new ArrayList<>();
        for (ImagenAdjunta imagen : imagenes) {
            bloques.add(Map.of(
                    "type", "image",
                    "source", Map.of(
                            "type", "base64",
                            "media_type", imagen.mediaType(),
                            "data", Base64.getEncoder().encodeToString(imagen.datos()))));
        }
        bloques.add(Map.of("type", "text", "text", promptUsuario));

        String texto = enviarMensaje(promptSistema, bloques, propiedades.maxTokens());
        return parsearJson(texto, tipoRespuesta);
    }

    private String enviarMensaje(String promptSistema, Object contenidoUsuario, int maxTokens) {
        if (propiedades.apiKey() == null || propiedades.apiKey().isBlank()) {
            throw new ClaudeNoConfiguradoExcepcion(
                    "ANTHROPIC_API_KEY no está configurada — no se puede generar contenido con Claude.");
        }

        Map<String, Object> cuerpo = Map.of(
                "model", propiedades.modelo(),
                "max_tokens", maxTokens,
                "system", promptSistema,
                "messages", List.of(Map.of("role", "user", "content", contenidoUsuario))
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

        log.debug("Respuesta de Claude — stopReason={}, cantidadBloques={}, tipos={}",
                respuesta.stopReason(), respuesta.content().size(),
                respuesta.content().stream().map(RespuestaAnthropicApi.BloqueContenido::type).toList());

        if ("max_tokens".equals(respuesta.stopReason())) {
            throw new RespuestaClaudeInvalidaExcepcion(
                    "Claude cortó la respuesta por límite de max_tokens (" + maxTokens
                            + ") antes de terminar — subí anthropic.max-tokens.", null);
        }

        return respuesta.content().stream()
                .filter(bloque -> "text".equals(bloque.type()) && bloque.text() != null)
                .map(RespuestaAnthropicApi.BloqueContenido::text)
                .findFirst()
                .orElseThrow(() -> new RespuestaClaudeInvalidaExcepcion(
                        "Claude no devolvió ningún bloque de texto (tipos recibidos: "
                                + respuesta.content().stream().map(RespuestaAnthropicApi.BloqueContenido::type).toList() + ").",
                        null));
    }

    private <T> T parsearJson(String texto, Class<T> tipoRespuesta) {
        String json = extraerJson(texto);
        try {
            return objectMapper.readValue(json, tipoRespuesta);
        } catch (JsonProcessingException excepcion) {
            throw new RespuestaClaudeInvalidaExcepcion(
                    "Claude no devolvió JSON válido: " + texto, excepcion);
        }
    }

    /**
     * Claude a veces envuelve el JSON en un bloque de código markdown (```json ... ```), o agrega
     * alguna narración antes/después del objeto a pesar de que el prompt le pida no hacerlo — esto
     * tolera ambos casos en vez de fallar por texto extra que no afecta el contenido real de la
     * respuesta: busca el primer '{' y extrae el bloque balanceado (respetando llaves dentro de
     * strings) en vez de asumir que el JSON ocupa todo el texto.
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

        int inicioObjeto = limpio.indexOf('{');
        if (inicioObjeto == -1) {
            return limpio;
        }
        String bloqueBalanceado = extraerBloqueBalanceado(limpio, inicioObjeto);
        return bloqueBalanceado != null ? bloqueBalanceado : limpio;
    }

    /** Extrae texto[inicio..] hasta que la llave que abre en "inicio" cierra, ignorando llaves dentro de strings. */
    private static String extraerBloqueBalanceado(String texto, int inicio) {
        int profundidad = 0;
        boolean dentroDeString = false;
        boolean escapando = false;

        for (int i = inicio; i < texto.length(); i++) {
            char c = texto.charAt(i);
            if (escapando) {
                escapando = false;
                continue;
            }
            if (c == '\\' && dentroDeString) {
                escapando = true;
                continue;
            }
            if (c == '"') {
                dentroDeString = !dentroDeString;
                continue;
            }
            if (dentroDeString) {
                continue;
            }
            if (c == '{') {
                profundidad++;
            } else if (c == '}') {
                profundidad--;
                if (profundidad == 0) {
                    return texto.substring(inicio, i + 1);
                }
            }
        }
        return null;
    }
}
