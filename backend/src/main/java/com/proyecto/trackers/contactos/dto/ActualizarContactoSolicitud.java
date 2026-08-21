package com.proyecto.trackers.contactos.dto;

import java.time.LocalDate;
import java.util.List;

/** Update parcial — cada campo null significa "no tocar" (incluye mover de etapa). */
public record ActualizarContactoSolicitud(
        String nombre,
        String contexto,
        String empresa,
        String relacion,
        String etapa,
        LocalDate ultimoContacto,
        String proximaAccion,
        LocalDate proximaAccionFecha,
        String canalPreferido,
        String notas,
        List<String> tags
) {
}
