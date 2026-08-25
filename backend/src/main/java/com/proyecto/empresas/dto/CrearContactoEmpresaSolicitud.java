package com.proyecto.empresas.dto;

import jakarta.validation.constraints.NotBlank;

public record CrearContactoEmpresaSolicitud(
        @NotBlank String nombre,
        String cargo,
        String email,
        String telefono,
        String linkedinUrl
) {
}
