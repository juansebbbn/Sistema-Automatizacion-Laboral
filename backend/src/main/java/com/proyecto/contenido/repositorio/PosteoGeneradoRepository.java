package com.proyecto.contenido.repositorio;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.contenido.modelo.PosteoGenerado;

public interface PosteoGeneradoRepository extends JpaRepository<PosteoGenerado, UUID> {

    List<PosteoGenerado> findAllByUsuarioIdOrderByCreadoEnDesc(UUID usuarioId);

    Optional<PosteoGenerado> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
