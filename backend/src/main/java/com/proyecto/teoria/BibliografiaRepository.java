package com.proyecto.teoria;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BibliografiaRepository extends JpaRepository<Bibliografia, UUID> {

    List<Bibliografia> findAllByOrderByOrdenAsc();
}
