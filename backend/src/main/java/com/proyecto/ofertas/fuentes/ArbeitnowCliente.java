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
 * Arbeitnow (documentacion/SPEC.md sección 5) — API pública sin key. Uno de los dos únicos
 * clientes de este paquete que se pudieron probar contra la API real durante el desarrollo (ver
 * PROGRESO.md): el resto necesita credenciales que este entorno no tiene.
 *
 * CORRECCIÓN (no era "feed 100% remoto" como se asumió originalmente): contra la API real, la
 * enorme mayoría de las ofertas son puestos locales en ciudades alemanas (Arbeitnow es sobre todo
 * una bolsa de empleo alemana) — solo una minoría trae el flag {@code remote:true}. Antes se le
 * ponía "global"/"remoto" a absolutamente todas por igual, lo que hacía que ofertas de Alemania
 * aparecieran aunque el usuario filtrara por otra región (ej. LATAM) — ver el filtro geográfico
 * duro en BuscadorOfertasServicio, que depende de que acá el dato sea real.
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
        // Solo lo que la propia API marca como remote:true es realmente abierto a cualquier país
        // (ver corrección en el javadoc de la clase) — el resto queda con su ubicación real (no
        // matchea ningún filtro de región/país, y el filtro geográfico duro de
        // BuscadorOfertasServicio lo excluye si el usuario filtró por región/país).
        boolean esRemotoVerificado = job.remote();
        return new OfertaExterna(
                job.slug(),
                job.companyName(),
                job.title(),
                limpiarHtml(job.description()),
                job.url(),
                esRemotoVerificado ? null : job.location(),
                esRemotoVerificado ? "global" : null,
                esRemotoVerificado ? "remoto" : null,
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
            boolean remote,
            @JsonProperty("created_at") long createdAt
    ) {
    }
}
