package com.proyecto.onboarding;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PerfilMarcaPersonalRepository extends JpaRepository<PerfilMarcaPersonal, UUID> {

    /**
     * Al ser una app de un solo usuario, esta tabla tiene a lo sumo una fila — este método es
     * el único punto de acceso de lectura que necesita el resto del código.
     */
    Optional<PerfilMarcaPersonal> findFirstByOrderByCreadoEnAsc();
}
