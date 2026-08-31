package com.proyecto.empresas.repositorio;

import com.proyecto.empresas.modelo.InteraccionEmpresa;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InteraccionEmpresaRepository extends JpaRepository<InteraccionEmpresa, UUID> {

    List<InteraccionEmpresa> findAllByEmpresaIdOrderByFechaDesc(UUID empresaId);

    // Alimenta la agenda combinada de "Seguimiento" (CAMBIOS.md, 27/08/2026) — trae de una sola
    // consulta los próximos pasos de TODAS las empresas del usuario, sin tener que traer cada
    // Empresa completa con sus interacciones desde el frontend (evita N+1).
    List<InteraccionEmpresa> findAllByEmpresa_UsuarioIdAndFechaProximoPasoIsNotNullOrderByFechaProximoPasoAsc(
            UUID usuarioId);
}
