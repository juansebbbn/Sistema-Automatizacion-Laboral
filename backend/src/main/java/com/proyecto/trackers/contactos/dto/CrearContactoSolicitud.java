package com.proyecto.trackers.contactos.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.util.List;

/** Alta manual de un contacto (a diferencia de la importación de CSV, que crea de a muchos). */
public record CrearContactoSolicitud(
        @NotBlank String nombre,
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
