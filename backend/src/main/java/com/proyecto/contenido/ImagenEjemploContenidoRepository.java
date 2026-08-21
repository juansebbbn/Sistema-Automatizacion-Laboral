package com.proyecto.contenido;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImagenEjemploContenidoRepository extends JpaRepository<ImagenEjemploContenido, UUID> {

    List<ImagenEjemploContenido> findByFormatoOrderByCreadoEnDesc(String formato);

    Optional<ImagenEjemploContenido> findByRutaArchivo(String rutaArchivo);
}
