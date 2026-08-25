package com.proyecto.empresas.repositorio;

import com.proyecto.empresas.modelo.ContactoEmpresa;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactoEmpresaRepository extends JpaRepository<ContactoEmpresa, UUID> {

    List<ContactoEmpresa> findAllByEmpresaIdOrderByNombreAsc(UUID empresaId);
}
