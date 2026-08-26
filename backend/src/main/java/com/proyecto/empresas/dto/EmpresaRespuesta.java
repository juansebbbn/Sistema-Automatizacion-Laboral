package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.Empresa;
import java.time.OffsetDateTime;
import java.util.UUID;

public record EmpresaRespuesta(
        UUID id,
        String nombre,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String empleadosEstimado,
        String linkedinUrl,
        OffsetDateTime creadoEn,
        OffsetDateTime actualizadoEn
) {
    public static EmpresaRespuesta desdeEntidad(Empresa empresa) {
        return new EmpresaRespuesta(
                empresa.getId(), empresa.getNombre(), empresa.getSitioWeb(), empresa.getRubro(),
                empresa.getTamanioEstimado(), empresa.getUbicacion(), empresa.getEmpleadosEstimado(),
                empresa.getLinkedinUrl(), empresa.getCreadoEn(), empresa.getActualizadoEn());
    }
}
