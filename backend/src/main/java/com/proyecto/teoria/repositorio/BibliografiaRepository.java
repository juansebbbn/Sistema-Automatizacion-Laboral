package com.proyecto.teoria.repositorio;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.teoria.modelo.Bibliografia;

public interface BibliografiaRepository extends JpaRepository<Bibliografia, UUID> {

    List<Bibliografia> findAllByOrderByOrdenAsc();
}
