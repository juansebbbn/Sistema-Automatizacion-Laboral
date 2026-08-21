package com.proyecto.trackers.candidaturas;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoCandidaturaRepository extends JpaRepository<EventoCandidatura, UUID> {

    List<EventoCandidatura> findAllByCandidaturaIdOrderByFechaDesc(UUID candidaturaId);
}
