package com.proyecto.contenido.repositorio;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.proyecto.contenido.modelo.EjemploContenido;

public interface EjemploContenidoRepository extends JpaRepository<EjemploContenido, UUID> {

    /** Biblioteca semilla compartida (usuario_id null) + los ejemplos propios del usuario (nunca los de otro). */
    @Query("select e from EjemploContenido e where e.formato = :formato "
            + "and (e.usuarioId is null or e.usuarioId = :usuarioId)")
    List<EjemploContenido> findByFormatoDisponiblesParaUsuario(
            @Param("formato") String formato, @Param("usuarioId") UUID usuarioId);
}
