package com.proyecto.ofertas.servicio;

import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.ofertas.dto.AnalisisOfertaClaude;
import com.proyecto.ofertas.dto.AnalisisOfertaRespuesta;
import com.proyecto.ofertas.dto.AnalizarOfertaSolicitud;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.servicio.ResumenPerfilTexto;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Análisis combinado de una oferta puntual — score de compatibilidad + mensaje al reclutador +
 * extracción de información de contacto, todo en una sola llamada a Claude (documentacion/SPEC.md
 * sección 9.8: "la misma llamada... también extrae la información de contacto"). Se usa tanto
 * para una oferta pegada por link/texto (sección 9.6) como, en el futuro, para el análisis
 * profundo de un resultado de búsqueda puntual.
 */
@Service
public class AnalisisOfertaServicio {

    private static final String PROMPT_SISTEMA = """
            Sos un asistente de búsqueda de empleo que analiza UNA oferta laboral puntual contra \
            el perfil de marca personal de un usuario. Respondés ÚNICAMENTE con un JSON válido, \
            sin texto adicional ni bloque de código markdown, con esta forma exacta:
            {"scoreCompatibilidad": 0-100, "mensajeReclutador": "mensaje de 50-70 palabras", \
            "tipoContacto": "formulario_externo" | "email_directo" | "postulacion_interna_plataforma" \
            | "persona_rrhh_mencionada" | "pagina_empresa" | "no_encontrado", "valorContacto": \
            "el email/link/nombre encontrado, o cadena vacía", "recomendacionContacto": "1-2 \
            frases con el próximo paso, en lenguaje simple"}

            Reglas para "mensajeReclutador": seguí la estructura Hook (por qué contactás) → \
            Conexión de tu experiencia con el rol → Prueba concreta (una métrica o logro real del \
            perfil) → Pedido de bajo compromiso (nunca pedir el trabajo directamente). En español, \
            en el tono del perfil, sin plantillas genéricas.

            Reglas para el análisis de contacto: analizá el texto completo de la oferta buscando \
            cómo postularse — un link a un ATS externo, un email, un botón de postulación interna \
            sin contacto visible, el nombre de una persona de RRHH mencionada, o solo la web de la \
            empresa. Si no encontrás nada, tipoContacto="no_encontrado" y la recomendación debe \
            sugerir usar el botón oficial de postulación o buscar un contacto de RRHH de esa \
            empresa en el tracker de networking — nunca dejar al usuario sin ninguna pista.

            Perfil de marca personal del usuario:
            %s
            """;

    private static final String PROMPT_USUARIO = """
            Texto completo de la oferta:
            \"\"\"
            %s
            \"\"\"
            """;

    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;
    private final RestClient restClient;

    public AnalisisOfertaServicio(PerfilMarcaPersonalServicio perfilServicio,
                                   AnthropicCliente anthropicCliente,
                                   RestClient.Builder restClientBuilder) {
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
        this.restClient = restClientBuilder.build();
    }

    public AnalisisOfertaRespuesta analizar(AnalizarOfertaSolicitud solicitud) {
        String textoOferta = resolverTextoOferta(solicitud);
        String resumenPerfil = ResumenPerfilTexto.construir(perfilServicio.obtener());

        String promptSistema = PROMPT_SISTEMA.formatted(resumenPerfil);
        String promptUsuario = PROMPT_USUARIO.formatted(textoOferta);

        AnalisisOfertaClaude resultado = anthropicCliente.generarJson(promptSistema, promptUsuario, AnalisisOfertaClaude.class);
        return AnalisisOfertaRespuesta.desde(resultado);
    }

    /**
     * Nunca hace fetch a LinkedIn (principio rector, SPEC.md sección 1) — para esos links pide
     * el texto pegado. Para el resto de las plataformas, un fetch puntual de la página que el
     * propio usuario pegó no es scraping en bulk (SPEC.md sección 9.6 / RESEARCH.md sección 6.6).
     */
    private String resolverTextoOferta(AnalizarOfertaSolicitud solicitud) {
        if (solicitud.texto() != null && !solicitud.texto().isBlank()) {
            return solicitud.texto();
        }

        String url = solicitud.url();
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("Pegá el texto de la oferta, o un link que no sea de LinkedIn.");
        }
        if (url.toLowerCase().contains("linkedin.com")) {
            throw new IllegalArgumentException(
                    "No se hace fetch a links de LinkedIn (principio rector del sistema) — pegá el texto de la oferta en vez del link.");
        }

        String html = restClient.get().uri(url).retrieve().body(String.class);
        return limpiarHtml(html);
    }

    private String limpiarHtml(String html) {
        if (html == null) {
            return "";
        }
        return html.replaceAll("(?is)<script.*?</script>", " ")
                .replaceAll("(?is)<style.*?</style>", " ")
                .replaceAll("<[^>]+>", " ")
                .replaceAll("\\s+", " ")
                .strip();
    }
}
