package com.proyecto.onboarding.repositorio;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.onboarding.modelo.PerfilMarcaPersonal;

public interface PerfilMarcaPersonalRepository extends JpaRepository<PerfilMarcaPersonal, UUID> {

    /** Cada usuario tiene a lo sumo una fila (índice único sobre usuario_id, migración V10). */
    Optional<PerfilMarcaPersonal> findByUsuarioId(UUID usuarioId);
}
