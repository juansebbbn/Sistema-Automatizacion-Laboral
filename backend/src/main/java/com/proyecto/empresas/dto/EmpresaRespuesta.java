package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.Empresa;
import java.time.OffsetDateTime;
import java.util.UUID;

/** Vista resumida — la que alcanza para el listado. */
public record EmpresaRespuesta(
        UUID id,
        String razonSocial,
        String cuit,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String facturacionEstimada,
        String empleadosEstimado,
        String linkedinUrl,
        OffsetDateTime fechaUltimoResearch,
        OffsetDateTime creadoEn,
        OffsetDateTime actualizadoEn
) {
    public static EmpresaRespuesta desdeEntidad(Empresa empresa) {
        return new EmpresaRespuesta(
                empresa.getId(), empresa.getRazonSocial(), empresa.getCuit(), empresa.getSitioWeb(),
                empresa.getRubro(), empresa.getTamanioEstimado(), empresa.getUbicacion(),
                empresa.getFacturacionEstimada(), empresa.getEmpleadosEstimado(), empresa.getLinkedinUrl(),
                empresa.getFechaUltimoResearch(), empresa.getCreadoEn(), empresa.getActualizadoEn());
    }
}
