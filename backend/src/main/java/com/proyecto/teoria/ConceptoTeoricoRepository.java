package com.proyecto.teoria;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConceptoTeoricoRepository extends JpaRepository<ConceptoTeorico, UUID> {

    List<ConceptoTeorico> findAllByOrderByCategoriaAscOrdenAsc();
}
