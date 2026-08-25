package com.proyecto.empresas.repositorio;

import com.proyecto.empresas.modelo.Empresa;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmpresaRepository extends JpaRepository<Empresa, UUID> {

    Page<Empresa> findAllByUsuarioId(UUID usuarioId, Pageable pageable);

    Page<Empresa> findAllByUsuarioIdAndRazonSocialContainingIgnoreCase(
            UUID usuarioId, String razonSocial, Pageable pageable);

    Optional<Empresa> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
