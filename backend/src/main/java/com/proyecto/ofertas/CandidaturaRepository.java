package com.proyecto.ofertas;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidaturaRepository extends JpaRepository<Candidatura, UUID> {

    List<Candidatura> findAllByUsuarioIdOrderByFechaUltimaActualizacionDesc(UUID usuarioId);

    Optional<Candidatura> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
