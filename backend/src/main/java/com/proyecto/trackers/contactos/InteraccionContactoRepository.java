package com.proyecto.trackers.contactos;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InteraccionContactoRepository extends JpaRepository<InteraccionContacto, UUID> {

    List<InteraccionContacto> findAllByContactoIdOrderByFechaDesc(UUID contactoId);
}
