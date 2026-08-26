package com.proyecto.empresas.repositorio;

import com.proyecto.empresas.modelo.Empresa;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmpresaRepository extends JpaRepository<Empresa, UUID> {

    List<Empresa> findAllByUsuarioIdOrderByNombreAsc(UUID usuarioId);

    Optional<Empresa> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
