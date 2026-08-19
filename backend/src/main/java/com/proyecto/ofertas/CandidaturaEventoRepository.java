package com.proyecto.ofertas;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidaturaEventoRepository extends JpaRepository<CandidaturaEvento, UUID> {

    List<CandidaturaEvento> findAllByCandidaturaIdOrderByFechaDesc(UUID candidaturaId);
}
