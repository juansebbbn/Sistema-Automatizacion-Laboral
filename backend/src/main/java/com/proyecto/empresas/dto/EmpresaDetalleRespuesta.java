package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.Empresa;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/** Vista de detalle (GET /api/empresas/{id}) — datos generales + contactos e interacciones. */
public record EmpresaDetalleRespuesta(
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
        OffsetDateTime actualizadoEn,
        List<ContactoEmpresaRespuesta> contactos,
        List<InteraccionEmpresaRespuesta> interacciones,
        List<NoticiaResearch> noticiasRecientes
) {
    public static EmpresaDetalleRespuesta desdeEntidad(Empresa empresa, List<ContactoEmpresaRespuesta> contactos,
                                                         List<InteraccionEmpresaRespuesta> interacciones,
                                                         List<NoticiaResearch> noticiasRecientes) {
        return new EmpresaDetalleRespuesta(
                empresa.getId(), empresa.getRazonSocial(), empresa.getCuit(), empresa.getSitioWeb(),
                empresa.getRubro(), empresa.getTamanioEstimado(), empresa.getUbicacion(),
                empresa.getFacturacionEstimada(), empresa.getEmpleadosEstimado(), empresa.getLinkedinUrl(),
                empresa.getFechaUltimoResearch(), empresa.getCreadoEn(), empresa.getActualizadoEn(),
                contactos, interacciones, noticiasRecientes);
    }
}
