package com.proyecto.networking;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactoNetworkingRepository extends JpaRepository<ContactoNetworking, UUID> {

    Optional<ContactoNetworking> findByUsuarioIdAndUrlLinkedin(UUID usuarioId, String urlLinkedin);

    List<ContactoNetworking> findAllByUsuarioIdOrderByScoreAlineacionDescNombreAsc(UUID usuarioId);

    Optional<ContactoNetworking> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
