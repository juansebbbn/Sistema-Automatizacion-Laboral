package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.InteraccionEmpresa;
import com.proyecto.empresas.modelo.TipoInteraccionEmpresa;
import java.time.OffsetDateTime;
import java.util.UUID;

public record InteraccionEmpresaRespuesta(
        UUID id,
        UUID contactoId,
        String contactoNombre,
        TipoInteraccionEmpresa tipo,
        OffsetDateTime fecha,
        String responsable,
        String resumen,
        String proximoPaso,
        OffsetDateTime fechaProximoPaso,
        OffsetDateTime creadoEn
) {
    public static InteraccionEmpresaRespuesta desdeEntidad(InteraccionEmpresa interaccion) {
        return new InteraccionEmpresaRespuesta(
                interaccion.getId(),
                interaccion.getContacto() != null ? interaccion.getContacto().getId() : null,
                interaccion.getContacto() != null ? interaccion.getContacto().getNombre() : null,
                interaccion.getTipo(), interaccion.getFecha(), interaccion.getResponsable(),
                interaccion.getResumen(), interaccion.getProximoPaso(), interaccion.getFechaProximoPaso(),
                interaccion.getCreadoEn());
    }
}
