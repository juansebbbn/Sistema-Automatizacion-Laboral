package com.proyecto.ofertas;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KeywordRendimientoRepository extends JpaRepository<KeywordRendimiento, UUID> {

    List<KeywordRendimiento> findAllByKeywordId(UUID keywordId);

    /** Conteo por usuario (vía la keyword dueña) — el disparador de "cada 20 búsquedas" es por usuario, no global. */
    long countByKeyword_UsuarioId(UUID usuarioId);
}
