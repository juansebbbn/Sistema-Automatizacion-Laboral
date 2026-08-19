package com.proyecto.networking.dto;

import java.time.LocalDate;
import java.util.List;

/** Campos que gestiona el usuario a mano — nunca se pisan al reimportar el CSV (SPEC.md sección 10.1). */
public record ActualizarContactoSolicitud(
        String nivelPrioridad,
        String tipoContacto,
        Boolean empresaObjetivo,
        String origenConexion,
        String estadoRelacion,
        String proximaAccion,
        LocalDate fechaRecordatorio,
        String notas,
        List<String> tags
) {
}
