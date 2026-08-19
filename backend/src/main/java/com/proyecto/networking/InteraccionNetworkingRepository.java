package com.proyecto.networking;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InteraccionNetworkingRepository extends JpaRepository<InteraccionNetworking, UUID> {

    List<InteraccionNetworking> findAllByContactoIdOrderByFechaDesc(UUID contactoId);
}
