package com.proyecto.ofertas.fuentes;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.proyecto.config.PropiedadesFuentesOfertas;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

/**
 * Adzuna (documentacion/SPEC.md sección 5) — agregador generalista, fuerte en Norteamérica y
 * Europa, 1.000 llamadas/mes gratis. Requiere ADZUNA_APP_ID + ADZUNA_APP_KEY.
 *
 * ADVERTENCIA HONESTA: el mapeo de request/response de acá está armado con el conocimiento
 * general disponible sobre la API pública de Adzuna, no verificado contra una llamada real (este
 * entorno de desarrollo no tiene credenciales de Adzuna — ver PROGRESO.md). Antes de confiar en
 * esto en producción, probarlo con una key real y ajustar los nombres de campo si hace falta.
 */
@Component
class AdzunaCliente implements FuenteOfertas {

    // Adzuna no cubre todos los países — solo se listan los que documentan soporte activo.
    // Si el país pedido no está acá, la fuente se saltea (mismo criterio que "sin API key").
    private static final Map<String, String> PAISES_SOPORTADOS = Map.ofEntries(
            Map.entry("us", "us"), Map.entry("estados unidos", "us"),
            Map.entry("gb", "gb"), Map.entry("reino unido", "gb"), Map.entry("uk", "gb"),
            Map.entry("de", "de"), Map.entry("alemania", "de"),
            Map.entry("fr", "fr"), Map.entry("francia", "fr"),
            Map.entry("es", "es"), Map.entry("españa", "es"),
            Map.entry("it", "it"), Map.entry("italia", "it"),
            Map.entry("br", "br"), Map.entry("brasil", "br"),
            Map.entry("mx", "mx"), Map.entry("méxico", "mx"), Map.entry("mexico", "mx"),
            Map.entry("ca", "ca"), Map.entry("canadá", "ca"), Map.entry("canada", "ca"));

    private final WebClient webClient;
    private final PropiedadesFuentesOfertas propiedades;

    AdzunaCliente(WebClient.Builder webClientBuilder, PropiedadesFuentesOfertas propiedades) {
        this.webClient = webClientBuilder.baseUrl("https://api.adzuna.com")
                .codecs(c -> c.defaultCodecs().maxInMemorySize(5 * 1024 * 1024))
                .build();
        this.propiedades = propiedades;
    }

    @Override
    public String fuenteInterna() {
        return "adzuna";
    }

    @Override
    public boolean estaDisponible() {
        return tieneCredenciales();
    }

    private boolean tieneCredenciales() {
        return propiedades.adzunaAppId() != null && !propiedades.adzunaAppId().isBlank()
                && propiedades.adzunaAppKey() != null && !propiedades.adzunaAppKey().isBlank();
    }

    @Override
    public Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais) {
        String codigoPais = pais == null ? null : PAISES_SOPORTADOS.get(pais.toLowerCase());
        if (!tieneCredenciales() || codigoPais == null) {
            return Mono.just(List.of());
        }

        String queKeywords = String.join(" ", keywords);

        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/v1/api/jobs/{pais}/search/1")
                        .queryParam("app_id", propiedades.adzunaAppId())
                        .queryParam("app_key", propiedades.adzunaAppKey())
                        .queryParam("results_per_page", 20)
                        .queryParam("what", queKeywords)
                        .queryParam("content-type", "application/json")
                        .build(codigoPais))
                .retrieve()
                .bodyToMono(Respuesta.class)
                .map(respuesta -> respuesta.results() == null ? List.<OfertaExterna>of() : respuesta.results().stream()
                        .map(r -> aOfertaExterna(r, region, pais))
                        .toList())
                .onErrorReturn(List.of());
    }

    private OfertaExterna aOfertaExterna(Resultado r, String region, String pais) {
        return new OfertaExterna(
                r.id(), nombreEmpresa(r), r.title(), r.description(), r.redirectUrl(),
                pais, region, null, formatearSalario(r), parsearFecha(r.created()),
                "adzuna", fuenteInterna());
    }

    private String nombreEmpresa(Resultado r) {
        return r.company() != null ? r.company().displayName() : null;
    }

    private String formatearSalario(Resultado r) {
        if (r.salaryMin() == null && r.salaryMax() == null) return null;
        return "%.0f - %.0f".formatted(
                r.salaryMin() == null ? 0 : r.salaryMin(), r.salaryMax() == null ? 0 : r.salaryMax());
    }

    private LocalDate parsearFecha(String creado) {
        try {
            return creado == null ? null : OffsetDateTime.parse(creado).toLocalDate();
        } catch (Exception excepcion) {
            return null;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Respuesta(List<Resultado> results) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Resultado(
            String id, String title, String description, Empresa company,
            @JsonProperty("redirect_url") String redirectUrl,
            @JsonProperty("salary_min") Double salaryMin,
            @JsonProperty("salary_max") Double salaryMax,
            String created) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Empresa(@JsonProperty("display_name") String displayName) {
    }
}
