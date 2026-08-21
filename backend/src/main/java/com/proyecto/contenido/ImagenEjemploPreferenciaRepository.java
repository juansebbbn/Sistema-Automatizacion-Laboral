package com.proyecto.contenido;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImagenEjemploPreferenciaRepository extends JpaRepository<ImagenEjemploPreferencia, UUID> {

    Optional<ImagenEjemploPreferencia> findByUsuarioIdAndImagenEjemploId(UUID usuarioId, UUID imagenEjemploId);

    List<ImagenEjemploPreferencia> findByUsuarioIdAndImagenEjemploIdIn(UUID usuarioId, List<UUID> imagenEjemploIds);
}
