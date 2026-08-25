package com.proyecto.ofertas.fuentes;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.proyecto.config.PropiedadesFuentesOfertas;
import java.util.List;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

/**
 * Jooble (documentacion/SPEC.md sección 5) — mejor alcance geográfico entre las gratuitas (60+
 * países), clave en JOOBLE_API_KEY.
 *
 * ADVERTENCIA HONESTA: igual que AdzunaCliente, el mapeo de request/response está armado con
 * conocimiento general de la API pública de Jooble, sin verificar contra una llamada real (sin
 * key en este entorno — ver PROGRESO.md). Revisar contra la respuesta real antes de confiar en
 * producción.
 */
@Component
class JoobleCliente implements FuenteOfertas {

    private final WebClient webClient;
    private final PropiedadesFuentesOfertas propiedades;

    JoobleCliente(WebClient.Builder webClientBuilder, PropiedadesFuentesOfertas propiedades) {
        this.webClient = webClientBuilder.baseUrl("https://jooble.org")
                .codecs(c -> c.defaultCodecs().maxInMemorySize(5 * 1024 * 1024))
                .build();
        this.propiedades = propiedades;
    }

    @Override
    public String fuenteInterna() {
        return "jooble";
    }

    @Override
    public boolean estaDisponible() {
        return propiedades.joobleApiKey() != null && !propiedades.joobleApiKey().isBlank();
    }

    @Override
    public Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais) {
        if (!estaDisponible()) {
            return Mono.just(List.of());
        }

        Map<String, Object> cuerpo = Map.of(
                "keywords", String.join(" ", keywords),
                "location", pais == null ? "" : pais);

        return webClient.post()
                .uri("/api/{key}", propiedades.joobleApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(cuerpo)
                .retrieve()
                .bodyToMono(Respuesta.class)
                .map(respuesta -> respuesta.jobs() == null ? List.<OfertaExterna>of() : respuesta.jobs().stream()
                        .map(job -> aOfertaExterna(job, region, pais))
                        .toList())
                .onErrorReturn(List.of());
    }

    private OfertaExterna aOfertaExterna(Job job, String region, String pais) {
        // Solo confiamos en el país/región pedidos si de verdad restringieron la búsqueda (Jooble
        // recibió un "location" no vacío) — con pais null, "location" viaja vacío y Jooble busca
        // en cualquier lado, así que estampar "region" igual sería inventar un dato (CAMBIOS.md:
        // esto colaba ofertas de EE.UU./Canadá bajo la etiqueta "latam" cuando el usuario filtraba
        // solo por región, sin país).
        boolean paisRealmenteFiltrado = pais != null && !pais.isBlank();
        return new OfertaExterna(
                job.link(), job.company(), job.title(), job.snippet(), job.link(),
                paisRealmenteFiltrado ? pais : null,
                paisRealmenteFiltrado ? region : null,
                job.type(), job.salary(), null, "jooble", fuenteInterna());
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Respuesta(List<Job> jobs) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Job(String title, String location, String snippet, String salary,
                        String type, String link, String company) {
    }
}
