package com.proyecto.trackers.contactos.repositorio;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.trackers.contactos.modelo.Contacto;

public interface ContactoRepository extends JpaRepository<Contacto, UUID> {

    List<Contacto> findAllByUsuarioIdOrderByProximaAccionFechaAsc(UUID usuarioId);

    Optional<Contacto> findByIdAndUsuarioId(UUID id, UUID usuarioId);

    Optional<Contacto> findByUsuarioIdAndUrlLinkedin(UUID usuarioId, String urlLinkedin);
}
