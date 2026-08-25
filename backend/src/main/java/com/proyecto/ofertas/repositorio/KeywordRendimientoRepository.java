package com.proyecto.ofertas.repositorio;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.ofertas.modelo.KeywordRendimiento;

public interface KeywordRendimientoRepository extends JpaRepository<KeywordRendimiento, UUID> {

    List<KeywordRendimiento> findAllByKeywordId(UUID keywordId);

    /** Conteo por usuario (vía la keyword dueña) — el disparador de "cada 20 búsquedas" es por usuario, no global. */
    long countByKeyword_UsuarioId(UUID usuarioId);
}
