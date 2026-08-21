package com.proyecto.contenido.youtube;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

/**
 * Cubre la lógica pura (sin red): extracción del id de video de distintas formas de URL, el
 * parser de JSON embebido por conteo de llaves, y la limpieza del XML de subtítulos. La llamada
 * HTTP real (obtenerContenido) no se puede probar sin red, igual que AnthropicClienteTest con la
 * API de Anthropic.
 */
class ExtractorYoutubeTest {

    private final ExtractorYoutube extractor = new ExtractorYoutube(RestClient.builder(), new ObjectMapper());

    @Test
    void extraerIdVideo_conUrlWatch_extraeElId() {
        assertThat(extractor.extraerIdVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).isEqualTo("dQw4w9WgXcQ");
    }

    @Test
    void extraerIdVideo_conUrlWatchYParametrosExtra_extraeElId() {
        assertThat(extractor.extraerIdVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s")).isEqualTo("dQw4w9WgXcQ");
    }

    @Test
    void extraerIdVideo_conUrlCorta_extraeElId() {
        assertThat(extractor.extraerIdVideo("https://youtu.be/dQw4w9WgXcQ")).isEqualTo("dQw4w9WgXcQ");
    }

    @Test
    void extraerIdVideo_conUrlDeShorts_extraeElId() {
        assertThat(extractor.extraerIdVideo("https://www.youtube.com/shorts/dQw4w9WgXcQ")).isEqualTo("dQw4w9WgXcQ");
    }

    @Test
    void extraerIdVideo_conUrlInvalida_lanzaUrlYoutubeInvalidaExcepcion() {
        assertThatThrownBy(() -> extractor.extraerIdVideo("https://vimeo.com/123456"))
                .isInstanceOf(UrlYoutubeInvalidaExcepcion.class);
    }

    @Test
    void encontrarCierreJson_conLlaveDentroDeUnString_noSeConfunde() {
        String texto = "prefijo {\"clave\": \"un valor con }; adentro\", \"otra\": 2} sufijo";
        int inicio = texto.indexOf('{');

        int fin = ExtractorYoutube.encontrarCierreJson(texto, inicio);

        assertThat(texto.substring(inicio, fin)).isEqualTo("{\"clave\": \"un valor con }; adentro\", \"otra\": 2}");
    }

    @Test
    void encontrarCierreJson_conObjetosAnidados_encuentraElCierreCorrecto() {
        String texto = "{\"a\":1,\"b\":{\"c\":2}};resto";

        int fin = ExtractorYoutube.encontrarCierreJson(texto, 0);

        assertThat(texto.substring(0, fin)).isEqualTo("{\"a\":1,\"b\":{\"c\":2}}");
    }

    @Test
    void limpiarTranscripcionXml_concatenaLosBloquesDeTextoYDecodificaEntidades() {
        String xml = "<transcript>"
                + "<text start=\"0.0\" dur=\"1.5\">Hola &amp; bienvenidos</text>"
                + "<text start=\"1.5\" dur=\"2.0\">a este video</text>"
                + "</transcript>";

        assertThat(ExtractorYoutube.limpiarTranscripcionXml(xml)).isEqualTo("Hola & bienvenidos a este video");
    }
}
