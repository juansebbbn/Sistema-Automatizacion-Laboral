package com.proyecto.contenido;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EjemploContenidoRepository extends JpaRepository<EjemploContenido, UUID> {

    List<EjemploContenido> findByFormato(String formato);
}
