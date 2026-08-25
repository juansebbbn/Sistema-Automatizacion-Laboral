package com.proyecto.trackers.contactos.repositorio;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.trackers.contactos.modelo.InteraccionContacto;

public interface InteraccionContactoRepository extends JpaRepository<InteraccionContacto, UUID> {

    List<InteraccionContacto> findAllByContactoIdOrderByFechaDesc(UUID contactoId);
}
