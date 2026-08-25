package com.proyecto.teoria.repositorio;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.teoria.modelo.ConceptoTeorico;

public interface ConceptoTeoricoRepository extends JpaRepository<ConceptoTeorico, UUID> {

    List<ConceptoTeorico> findAllByOrderByCategoriaAscOrdenAsc();
}
