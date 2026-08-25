package com.proyecto.trackers.contenido.repositorio;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.trackers.contenido.modelo.ItemContenido;

public interface ItemContenidoRepository extends JpaRepository<ItemContenido, UUID> {

    List<ItemContenido> findAllByUsuarioIdOrderByFechaProgramadaAsc(UUID usuarioId);

    Optional<ItemContenido> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
