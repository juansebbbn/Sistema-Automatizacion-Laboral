package com.proyecto.auditor;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditoriaPerfilRepository extends JpaRepository<AuditoriaPerfil, UUID> {

    List<AuditoriaPerfil> findAllByOrderByFechaAuditoriaDesc();

    List<AuditoriaPerfil> findAllByPlataformaAndCampoOrderByFechaAuditoriaDesc(String plataforma, String campo);
}
