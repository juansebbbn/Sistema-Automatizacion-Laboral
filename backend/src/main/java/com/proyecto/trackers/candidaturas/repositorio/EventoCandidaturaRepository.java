package com.proyecto.trackers.candidaturas.repositorio;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.trackers.candidaturas.modelo.EventoCandidatura;

public interface EventoCandidaturaRepository extends JpaRepository<EventoCandidatura, UUID> {

    List<EventoCandidatura> findAllByCandidaturaIdOrderByFechaDesc(UUID candidaturaId);
}
