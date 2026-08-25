package com.proyecto.trackers.candidaturas.repositorio;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.trackers.candidaturas.modelo.Candidatura;

public interface CandidaturaRepository extends JpaRepository<Candidatura, UUID> {

    List<Candidatura> findAllByUsuarioIdOrderByActualizadoEnDesc(UUID usuarioId);

    Optional<Candidatura> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
