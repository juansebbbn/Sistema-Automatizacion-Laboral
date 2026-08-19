package com.proyecto.contenido;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PosteoGeneradoRepository extends JpaRepository<PosteoGenerado, UUID> {

    List<PosteoGenerado> findAllByOrderByCreadoEnDesc();
}
