package com.proyecto.empresas.dto;

import jakarta.validation.constraints.NotBlank;

public record ResearchSolicitud(@NotBlank String nombreEmpresa, String urlOpcional) {
}
