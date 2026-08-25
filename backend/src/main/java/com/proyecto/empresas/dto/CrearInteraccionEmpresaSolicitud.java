package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.TipoInteraccionEmpresa;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;
import java.util.UUID;

/** "responsable" es opcional: si no viene, el servicio lo completa con el email del usuario actual. */
public record CrearInteraccionEmpresaSolicitud(
        UUID contactoId,
        @NotNull TipoInteraccionEmpresa tipo,
        OffsetDateTime fecha,
        String responsable,
        @NotNull String resumen,
        String proximoPaso,
        OffsetDateTime fechaProximoPaso
) {
}
