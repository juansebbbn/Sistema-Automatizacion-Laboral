package com.proyecto.trackers.contenido;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemContenidoRepository extends JpaRepository<ItemContenido, UUID> {

    List<ItemContenido> findAllByUsuarioIdOrderByFechaProgramadaAsc(UUID usuarioId);

    Optional<ItemContenido> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
