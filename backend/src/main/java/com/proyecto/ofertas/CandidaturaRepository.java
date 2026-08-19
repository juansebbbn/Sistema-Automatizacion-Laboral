package com.proyecto.ofertas;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidaturaRepository extends JpaRepository<Candidatura, UUID> {

    List<Candidatura> findAllByOrderByFechaUltimaActualizacionDesc();
}
