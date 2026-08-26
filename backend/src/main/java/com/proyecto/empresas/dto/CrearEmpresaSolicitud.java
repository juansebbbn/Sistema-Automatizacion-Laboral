package com.proyecto.empresas.dto;

import jakarta.validation.constraints.NotBlank;

public record CrearEmpresaSolicitud(
        @NotBlank String nombre,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String empleadosEstimado,
        String linkedinUrl
) {
}
