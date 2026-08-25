package com.proyecto.ofertas.repositorio;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.ofertas.modelo.OfertaCache;

public interface OfertaCacheRepository extends JpaRepository<OfertaCache, UUID> {

    List<OfertaCache> findAllByHashBusquedaAndFechaCacheadoAfter(String hashBusqueda, OffsetDateTime desde);

    void deleteAllByHashBusqueda(String hashBusqueda);
}
