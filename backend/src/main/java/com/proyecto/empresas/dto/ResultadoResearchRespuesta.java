package com.proyecto.empresas.dto;

import java.util.List;
import java.util.UUID;

/** "researchSnapshotId" es el id a pasar en CrearEmpresaSolicitud.researchSnapshotId al confirmar. */
public record ResultadoResearchRespuesta(UUID researchSnapshotId, DatosResearchEmpresa datos, List<FuenteConsultada> fuentesConsultadas) {
}
