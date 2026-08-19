package com.proyecto.ofertas.fuentes;

import com.proyecto.config.PropiedadesFuentesOfertas;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

/**
 * Get on Board (documentacion/SPEC.md sección 5) — portal curado de empleos tech en LatAm y
 * remoto, fuente "premium" para perfiles tech (RESEARCH.md sección 10).
 *
 * PENDIENTE REAL, no implementado todavía: no se pudo verificar la forma exacta de la API v0 de
 * Get on Board sin una cuenta/API key real (este entorno no tiene GETONBOARD_API_KEY — ver
 * PROGRESO.md). En vez de adivinar nombres de campos y arriesgar un mapeo silenciosamente
 * incorrecto, esta clase queda con la estructura lista (implementa FuenteOfertas, respeta el
 * contrato de "saltear si no hay key") pero `buscar` siempre devuelve vacío hasta que se
 * complete la integración real con la documentación oficial a la vista.
 */
@Component
class GetOnBoardCliente implements FuenteOfertas {

    private static final Logger log = LoggerFactory.getLogger(GetOnBoardCliente.class);

    private final PropiedadesFuentesOfertas propiedades;

    GetOnBoardCliente(PropiedadesFuentesOfertas propiedades) {
        this.propiedades = propiedades;
    }

    @Override
    public String fuenteInterna() {
        return "getonboard";
    }

    @Override
    public boolean estaDisponible() {
        return false; // integración pendiente — ver comentario de la clase
    }

    @Override
    public Mono<List<OfertaExterna>> buscar(List<String> keywords, String region, String pais) {
        if (propiedades.getonboardApiKey() != null && !propiedades.getonboardApiKey().isBlank()) {
            log.warn("GETONBOARD_API_KEY está configurada pero la integración todavía no está implementada (ver GetOnBoardCliente).");
        }
        return Mono.just(List.of());
    }
}
