package com.proyecto.ofertas.fuentes;

import com.proyecto.config.PropiedadesFuentesOfertas;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

/**
 * Torre.ai (documentacion/SPEC.md sección 5) — red de talento remoto/LatAm, API/MCP gratis.
 *
 * PENDIENTE REAL, no implementado todavía — mismo motivo que GetOnBoardCliente: sin credenciales
 * reales en este entorno no se pudo verificar la forma exacta del endpoint de búsqueda de
 * oportunidades. Estructura lista, `buscar` devuelve vacío hasta completar la integración con
 * la documentación oficial a la vista (ver PROGRESO.md).
 */
@Component
class TorreCliente implements FuenteOfertas {

    private static final Logger log = LoggerFactory.getLogger(TorreCliente.class);

    private final PropiedadesFuentesOfertas propiedades;

    TorreCliente(PropiedadesFuentesOfertas propiedades) {
        this.propiedades = propiedades;
    }

    @Override
    public String fuenteInterna() {
        return "torre";
    }

    @Override
    public boolean estaDisponible() {
        return false; // integración pendiente — ver comentario de la clase
    }

    @Override
    public Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais) {
        if (propiedades.torreApiKey() != null && !propiedades.torreApiKey().isBlank()) {
            log.warn("TORRE_API_KEY está configurada pero la integración todavía no está implementada (ver TorreCliente).");
        }
        return Mono.just(List.of());
    }
}
