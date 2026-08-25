package com.proyecto.empresas.repositorio;

import com.proyecto.empresas.modelo.ResearchSnapshot;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResearchSnapshotRepository extends JpaRepository<ResearchSnapshot, UUID> {

    List<ResearchSnapshot> findAllByEmpresaIdOrderByFechaDesc(UUID empresaId);

    Optional<ResearchSnapshot> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
