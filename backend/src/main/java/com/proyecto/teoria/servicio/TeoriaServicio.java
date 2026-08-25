package com.proyecto.teoria.servicio;

import com.proyecto.teoria.dto.BibliografiaRespuesta;
import com.proyecto.teoria.dto.ConceptoTeoricoRespuesta;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import com.proyecto.teoria.repositorio.ConceptoTeoricoRepository;
import com.proyecto.teoria.repositorio.BibliografiaRepository;

/**
 * Contenido 100% estático (documentacion/SPEC.md sección 11.3) — este servicio solo lee y arma
 * la respuesta, no genera nada con IA. La única lógica real es resolver bibliografia_relacionada
 * (una lista de UUIDs en la entidad) contra la tabla bibliografia para que el frontend reciba
 * los datos completos de cada referencia sin tener que pedirlos aparte.
 */
@Service
public class TeoriaServicio {

    private final ConceptoTeoricoRepository conceptoTeoricoRepository;
    private final BibliografiaRepository bibliografiaRepository;

    public TeoriaServicio(ConceptoTeoricoRepository conceptoTeoricoRepository,
                           BibliografiaRepository bibliografiaRepository) {
        this.conceptoTeoricoRepository = conceptoTeoricoRepository;
        this.bibliografiaRepository = bibliografiaRepository;
    }

    public List<ConceptoTeoricoRespuesta> obtenerConceptos() {
        Map<UUID, BibliografiaRespuesta> bibliografiaPorId = bibliografiaRepository.findAllByOrderByOrdenAsc().stream()
                .map(BibliografiaRespuesta::desdeEntidad)
                .collect(Collectors.toMap(BibliografiaRespuesta::id, Function.identity()));

        return conceptoTeoricoRepository.findAllByOrderByCategoriaAscOrdenAsc().stream()
                .map(concepto -> new ConceptoTeoricoRespuesta(
                        concepto.getId(),
                        concepto.getCategoria(),
                        concepto.getTitulo(),
                        concepto.getResumen(),
                        concepto.getContenidoExtendido(),
                        resolverBibliografia(concepto.getBibliografiaRelacionada(), bibliografiaPorId)))
                .toList();
    }

    public List<BibliografiaRespuesta> obtenerBibliografiaCompleta() {
        return bibliografiaRepository.findAllByOrderByOrdenAsc().stream()
                .map(BibliografiaRespuesta::desdeEntidad)
                .toList();
    }

    private List<BibliografiaRespuesta> resolverBibliografia(List<UUID> idsRelacionados,
                                                               Map<UUID, BibliografiaRespuesta> bibliografiaPorId) {
        if (idsRelacionados == null) {
            return List.of();
        }
        return idsRelacionados.stream()
                .map(bibliografiaPorId::get)
                .filter(java.util.Objects::nonNull)
                .toList();
    }
}
