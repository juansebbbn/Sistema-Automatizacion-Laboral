package com.proyecto.ofertas;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KeywordBusquedaRepository extends JpaRepository<KeywordBusqueda, UUID> {

    List<KeywordBusqueda> findAllByUsuarioId(UUID usuarioId);

    List<KeywordBusqueda> findAllByUsuarioIdAndActivaTrue(UUID usuarioId);
}
