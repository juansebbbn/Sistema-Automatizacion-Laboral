package com.proyecto.empresas.dto;

/** Edición manual — todos los campos opcionales, solo se pisa lo que venga no-nulo. */
public record ActualizarEmpresaSolicitud(
        String razonSocial,
        String cuit,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String facturacionEstimada,
        String empleadosEstimado,
        String linkedinUrl
) {
}
