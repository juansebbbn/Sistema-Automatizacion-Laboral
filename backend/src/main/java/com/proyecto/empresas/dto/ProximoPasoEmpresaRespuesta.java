package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.InteraccionEmpresa;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Fila liviana para la agenda combinada de "Seguimiento" (CAMBIOS.md, 27/08/2026) — evita traer
 * cada {@link com.proyecto.empresas.modelo.Empresa} completa con todas sus interacciones solo
 * para leer el próximo paso de cada una.
 */
public record ProximoPasoEmpresaRespuesta(
        UUID interaccionId,
        UUID empresaId,
        String empresaNombre,
        String proximoPaso,
        OffsetDateTime fechaProximoPaso
) {
    public static ProximoPasoEmpresaRespuesta desdeEntidad(InteraccionEmpresa interaccion) {
        return new ProximoPasoEmpresaRespuesta(
                interaccion.getId(),
                interaccion.getEmpresa().getId(),
                interaccion.getEmpresa().getNombre(),
                interaccion.getProximoPaso(),
                interaccion.getFechaProximoPaso());
    }
}
