package com.proyecto.onboarding;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PerfilMarcaPersonalRepository extends JpaRepository<PerfilMarcaPersonal, UUID> {

    /** Cada usuario tiene a lo sumo una fila (índice único sobre usuario_id, migración V10). */
    Optional<PerfilMarcaPersonal> findByUsuarioId(UUID usuarioId);
}
