package com.proyecto.empresas.repositorio;

import com.proyecto.empresas.modelo.InteraccionEmpresa;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InteraccionEmpresaRepository extends JpaRepository<InteraccionEmpresa, UUID> {

    List<InteraccionEmpresa> findAllByEmpresaIdOrderByFechaDesc(UUID empresaId);
}
