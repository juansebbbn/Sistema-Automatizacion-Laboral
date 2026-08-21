package com.proyecto.contenido.youtube;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Extrae el tema de un video de YouTube a partir de su link (CAMBIOS.md, 21/08/2026 — refactor
 * del generador de contenido: "Obtener prompt sobre el tema desde un video de YouTube").
 *
 * No existe una API oficial que devuelva la transcripción de un video arbitrario sin ser su
 * dueño (la API de YouTube Data v3 solo permite descargar subtítulos de videos propios vía
 * OAuth) — así que, igual que las librerías de "youtube transcript" más usadas, esto lee la
 * página pública del video y extrae el JSON embebido (`ytInitialPlayerResponse`) que el propio
 * reproductor de YouTube usa para armar la lista de pistas de subtítulos. Es una técnica no
 * oficial: puede romperse si YouTube cambia la estructura de esa página. Cuando no hay
 * subtítulos disponibles (o falla la extracción de la transcripción puntual), se cae a
 * título + descripción del video, que vienen en el mismo JSON.
 */
@Service
public class ExtractorYoutube {

    private static final Pattern PATRON_ID_VIDEO = Pattern.compile(
            "(?:youtube\\.com/(?:watch\\?v=|shorts/|embed/)|youtu\\.be/)([A-Za-z0-9_-]{11})");
    private static final String MARCADOR_PLAYER_RESPONSE = "ytInitialPlayerResponse = ";
    private static final Pattern PATRON_TEXTO_TRANSCRIPCION = Pattern.compile("<text[^>]*>(.*?)</text>", Pattern.DOTALL);

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public ExtractorYoutube(RestClient.Builder restClientBuilder, ObjectMapper objectMapper) {
        this.restClient = restClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    public record ContenidoVideo(String titulo, String descripcion, String transcripcion) {
    }

    public String extraerIdVideo(String url) {
        Matcher coincidencia = PATRON_ID_VIDEO.matcher(url);
        if (!coincidencia.find()) {
            throw new UrlYoutubeInvalidaExcepcion("No se pudo reconocer un id de video de YouTube en ese link.");
        }
        return coincidencia.group(1);
    }

    public ContenidoVideo obtenerContenido(String videoId) {
        String html;
        try {
            html = restClient.get()
                    .uri("https://www.youtube.com/watch?v=" + videoId)
                    .header("Accept-Language", "es-419,es;q=0.9,en;q=0.8")
                    .header("User-Agent", "Mozilla/5.0 (compatible; marca-personal-bot/1.0)")
                    .retrieve()
                    .body(String.class);
        } catch (RestClientException excepcion) {
            throw new ExtraccionYoutubeFallidaExcepcion("No se pudo acceder al video en YouTube.");
        }
        if (html == null) {
            throw new ExtraccionYoutubeFallidaExcepcion("No se pudo acceder al video en YouTube.");
        }

        JsonNode playerResponse = extraerPlayerResponse(html);
        if (playerResponse == null) {
            throw new ExtraccionYoutubeFallidaExcepcion(
                    "No se pudo leer la información del video (¿el link es correcto y el video es público?).");
        }

        JsonNode videoDetails = playerResponse.path("videoDetails");
        String titulo = videoDetails.path("title").asText(null);
        if (titulo == null || titulo.isBlank()) {
            throw new ExtraccionYoutubeFallidaExcepcion("El video no está disponible o es privado.");
        }
        String descripcion = videoDetails.path("shortDescription").asText(null);

        String transcripcion = intentarObtenerTranscripcion(playerResponse);
        return new ContenidoVideo(titulo, descripcion, transcripcion);
    }

    private JsonNode extraerPlayerResponse(String html) {
        int inicioMarcador = html.indexOf(MARCADOR_PLAYER_RESPONSE);
        if (inicioMarcador == -1) {
            return null;
        }
        int inicioJson = inicioMarcador + MARCADOR_PLAYER_RESPONSE.length();
        int finJson = encontrarCierreJson(html, inicioJson);
        if (finJson == -1) {
            return null;
        }
        try {
            return objectMapper.readTree(html.substring(inicioJson, finJson));
        } catch (JsonProcessingException excepcion) {
            return null;
        }
    }

    /**
     * Cuenta llaves para encontrar dónde termina el objeto JSON que arranca en {@code inicio},
     * ignorando llaves dentro de strings — más robusto que buscar el primer "};" literal, que
     * puede aparecer dentro de la descripción del video u otro campo de texto.
     */
    static int encontrarCierreJson(String texto, int inicio) {
        int profundidad = 0;
        boolean dentroDeString = false;
        boolean escapando = false;
        for (int i = inicio; i < texto.length(); i++) {
            char caracter = texto.charAt(i);
            if (escapando) {
                escapando = false;
                continue;
            }
            if (caracter == '\\') {
                escapando = true;
                continue;
            }
            if (caracter == '"') {
                dentroDeString = !dentroDeString;
                continue;
            }
            if (dentroDeString) {
                continue;
            }
            if (caracter == '{') {
                profundidad++;
            } else if (caracter == '}') {
                profundidad--;
                if (profundidad == 0) {
                    return i + 1;
                }
            }
        }
        return -1;
    }

    private String intentarObtenerTranscripcion(JsonNode playerResponse) {
        JsonNode pistas = playerResponse.path("captions").path("playerCaptionsTracklistRenderer").path("captionTracks");
        if (!pistas.isArray() || pistas.isEmpty()) {
            return null;
        }
        String urlPista = elegirPistaPreferida(pistas);
        if (urlPista == null) {
            return null;
        }
        try {
            String xml = restClient.get().uri(urlPista).retrieve().body(String.class);
            return xml == null || xml.isBlank() ? null : limpiarTranscripcionXml(xml);
        } catch (RestClientException excepcion) {
            return null;
        }
    }

    private String elegirPistaPreferida(JsonNode pistas) {
        for (JsonNode pista : pistas) {
            if (pista.path("languageCode").asText("").startsWith("es")) {
                return pista.path("baseUrl").asText(null);
            }
        }
        return pistas.get(0).path("baseUrl").asText(null);
    }

    /** El XML de subtítulos de YouTube es una lista de {@code <text start="..">contenido</text>} — se concatena todo el texto plano. */
    static String limpiarTranscripcionXml(String xml) {
        Matcher coincidencias = PATRON_TEXTO_TRANSCRIPCION.matcher(xml);
        StringBuilder texto = new StringBuilder();
        while (coincidencias.find()) {
            String fragmento = coincidencias.group(1)
                    .replace("&amp;", "&")
                    .replace("&#39;", "'")
                    .replace("&quot;", "\"")
                    .replace("&lt;", "<")
                    .replace("&gt;", ">");
            texto.append(fragmento).append(' ');
        }
        return texto.toString().strip();
    }
}
