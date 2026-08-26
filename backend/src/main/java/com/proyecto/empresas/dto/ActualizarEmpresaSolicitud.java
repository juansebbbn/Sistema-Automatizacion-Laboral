package com.proyecto.empresas.dto;

/** Edición parcial (PATCH) — solo se pisa lo que venga no-nulo. */
public record ActualizarEmpresaSolicitud(
        String nombre,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String empleadosEstimado,
        String linkedinUrl
) {
}
