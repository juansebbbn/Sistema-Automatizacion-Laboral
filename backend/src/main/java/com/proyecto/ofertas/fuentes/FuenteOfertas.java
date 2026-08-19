package com.proyecto.ofertas.fuentes;

import java.util.List;
import reactor.core.publisher.Mono;

/**
 * Contrato común de las fuentes externas de ofertas (documentacion/SPEC.md sección 5 y 9.4).
 * Devuelve `Mono` (no bloqueante) para que BuscadorOfertasServicio pueda lanzar varias fuentes en
 * paralelo con WebClient, como pide la sección 9.4. Si la fuente necesita una API key que no está
 * configurada, `estaDisponible()` devuelve false y el orquestador la saltea sin llamarla —
 * degradación con gracia, igual que se hizo con Claude cuando falta ANTHROPIC_API_KEY.
 */
public interface FuenteOfertas {

    /** Identificador interno — nunca se expone al frontend (SPEC.md sección 9.5). */
    String fuenteInterna();

    boolean estaDisponible();

    Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais);
}
