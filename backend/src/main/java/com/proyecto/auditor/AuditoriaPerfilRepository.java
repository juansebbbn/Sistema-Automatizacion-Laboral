package com.proyecto.auditor;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditoriaPerfilRepository extends JpaRepository<AuditoriaPerfil, UUID> {

    List<AuditoriaPerfil> findAllByUsuarioIdOrderByFechaAuditoriaDesc(UUID usuarioId);

    List<AuditoriaPerfil> findAllByUsuarioIdAndPlataformaAndCampoOrderByFechaAuditoriaDesc(
            UUID usuarioId, String plataforma, String campo);
}
