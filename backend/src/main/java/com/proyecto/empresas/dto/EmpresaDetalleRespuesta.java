package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.Empresa;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/** Vista de detalle (GET /api/empresas/{id}) — datos generales + contactos e interacciones. */
public record EmpresaDetalleRespuesta(
        UUID id,
        String nombre,
        String sitioWeb,
        String rubro,
        String tamanioEstimado,
        String ubicacion,
        String empleadosEstimado,
        String linkedinUrl,
        OffsetDateTime creadoEn,
        OffsetDateTime actualizadoEn,
        List<ContactoEmpresaRespuesta> contactos,
        List<InteraccionEmpresaRespuesta> interacciones
) {
    public static EmpresaDetalleRespuesta desdeEntidad(Empresa empresa, List<ContactoEmpresaRespuesta> contactos,
                                                         List<InteraccionEmpresaRespuesta> interacciones) {
        return new EmpresaDetalleRespuesta(
                empresa.getId(), empresa.getNombre(), empresa.getSitioWeb(), empresa.getRubro(),
                empresa.getTamanioEstimado(), empresa.getUbicacion(), empresa.getEmpleadosEstimado(),
                empresa.getLinkedinUrl(), empresa.getCreadoEn(), empresa.getActualizadoEn(),
                contactos, interacciones);
    }
}
