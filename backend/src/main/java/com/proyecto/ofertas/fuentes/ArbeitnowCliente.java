package com.proyecto.ofertas.fuentes;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

/**
 * Arbeitnow (documentacion/SPEC.md sección 5) — feed 100% remoto, API pública sin key. Uno de
 * los dos únicos clientes de este paquete que se pudieron probar contra la API real durante el
 * desarrollo (ver PROGRESO.md): el resto necesita credenciales que este entorno no tiene.
 */
@Component
class ArbeitnowCliente implements FuenteOfertas {

    private final WebClient webClient;

    ArbeitnowCliente(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder
                .baseUrl("https://www.arbeitnow.com")
                // el default de 256KB de WebClient no alcanza para las ~175 ofertas con
                // descripción completa que trae este feed en un solo request.
                .codecs(c -> c.defaultCodecs().maxInMemorySize(5 * 1024 * 1024))
                .build();
    }

    @Override
    public String fuenteInterna() {
        return "arbeitnow";
    }

    @Override
    public boolean estaDisponible() {
        return true; // sin API key
    }

    @Override
    public Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais) {
        return webClient.get()
                .uri("/api/job-board-api")
                .retrieve()
                .bodyToMono(Respuesta.class)
                .map(respuesta -> respuesta.data() == null ? List.<OfertaExterna>of() : respuesta.data().stream()
                        .filter(job -> FiltroPorKeywords.coincide(keywords, job.title(), job.description()))
                        .map(this::aOfertaExterna)
                        .toList())
                .onErrorReturn(List.of());
    }

    private OfertaExterna aOfertaExterna(Job job) {
        return new OfertaExterna(
                job.slug(),
                job.companyName(),
                job.title(),
                limpiarHtml(job.description()),
                job.url(),
                null,
                "global",
                "remoto",
                null,
                Instant.ofEpochSecond(job.createdAt()).atZone(ZoneOffset.UTC).toLocalDate(),
                "arbeitnow",
                fuenteInterna());
    }

    private String limpiarHtml(String texto) {
        return Optional.ofNullable(texto).map(t -> t.replaceAll("<[^>]+>", " ").replaceAll("\\s+", " ").strip()).orElse(null);
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Respuesta(List<Job> data) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Job(
            String slug,
            @JsonProperty("company_name") String companyName,
            String title,
            String description,
            String url,
            String location,
            @JsonProperty("created_at") long createdAt
    ) {
    }
}
