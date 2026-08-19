package com.proyecto.ofertas.fuentes;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

/**
 * RemoteOK (documentacion/SPEC.md sección 5) — feed 100% remoto, API pública sin key. Devuelve un
 * array donde el primer elemento es metadata ("legal", "last_updated") en vez de una oferta, así
 * que se parsea como JsonNode genérico y se descarta cualquier elemento sin "position"/"company"
 * en vez de asumir una posición fija — más robusto que asumir "siempre el índice 0".
 *
 * RemoteOK pide en sus términos de API enlazar de vuelta a cada oferta con su URL real (ver el
 * campo "legal" de la respuesta) — se cumple simplemente exponiendo `urlOferta` tal cual la
 * devuelve la API, que ya apunta a remoteok.com.
 */
@Component
class RemoteOkCliente implements FuenteOfertas {

    private final WebClient webClient;

    RemoteOkCliente(WebClient.Builder webClientBuilder) {
        // RemoteOK bloquea clientes sin User-Agent con un 403 — se identifica el proyecto en vez
        // de simular un navegador.
        this.webClient = webClientBuilder
                .baseUrl("https://remoteok.com")
                .defaultHeader(HttpHeaders.USER_AGENT, "automatizacion-laboral-personal/0.1")
                .codecs(c -> c.defaultCodecs().maxInMemorySize(5 * 1024 * 1024))
                .build();
    }

    @Override
    public String fuenteInterna() {
        return "remoteok";
    }

    @Override
    public boolean estaDisponible() {
        return true;
    }

    @Override
    public Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais) {
        return webClient.get()
                .uri("/api")
                .retrieve()
                .bodyToMono(JsonNode.class)
                .map(nodo -> mapearOfertas(nodo, keywords))
                .onErrorReturn(List.of());
    }

    private List<OfertaExterna> mapearOfertas(JsonNode raiz, List<String> keywords) {
        List<OfertaExterna> resultado = new ArrayList<>();
        if (!raiz.isArray()) {
            return resultado;
        }
        for (JsonNode item : raiz) {
            if (!item.hasNonNull("position") || !item.hasNonNull("company")) {
                continue; // el primer elemento del array es metadata, no una oferta
            }
            String titulo = item.path("position").asText();
            String descripcion = item.path("description").asText(null);
            if (!FiltroPorKeywords.coincide(keywords, titulo, descripcion)) {
                continue;
            }
            resultado.add(new OfertaExterna(
                    item.path("id").asText(null),
                    item.path("company").asText(null),
                    titulo,
                    descripcion,
                    item.hasNonNull("url") ? item.path("url").asText() : item.path("apply_url").asText(null),
                    null,
                    "global",
                    "remoto",
                    formatearSalario(item),
                    parsearFecha(item),
                    "remoteok",
                    fuenteInterna()));
        }
        return resultado;
    }

    private String formatearSalario(JsonNode item) {
        long min = item.path("salary_min").asLong(0);
        long max = item.path("salary_max").asLong(0);
        if (min <= 0 && max <= 0) {
            return null;
        }
        return "USD " + min + " - " + max;
    }

    private LocalDate parsearFecha(JsonNode item) {
        if (!item.hasNonNull("date")) {
            return null;
        }
        try {
            return OffsetDateTime.parse(item.path("date").asText()).toLocalDate();
        } catch (Exception excepcion) {
            return null;
        }
    }
}
