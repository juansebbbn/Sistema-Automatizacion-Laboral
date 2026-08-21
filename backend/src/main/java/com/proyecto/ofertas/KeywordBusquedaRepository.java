package com.proyecto.ofertas;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KeywordBusquedaRepository extends JpaRepository<KeywordBusqueda, UUID> {

    List<KeywordBusqueda> findAllByUsuarioId(UUID usuarioId);

    List<KeywordBusqueda> findAllByUsuarioIdAndActivaTrue(UUID usuarioId);

    Optional<KeywordBusqueda> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
