package com.proyecto.empresas.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

/**
 * Alta de una empresa — a mano o confirmando los datos de un research (en ese caso
 * "researchSnapshotId" linkea el snapshot ya guardado, huérfano hasta este momento, a la empresa
 * recién creada; ver ResearchSnapshot).
 */
public record CrearEmpresaSolicitud(
        @NotBlank String razonSocial,
        String cuit,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String facturacionEstimada,
        String empleadosEstimado,
        String linkedinUrl,
        UUID researchSnapshotId
) {
}
