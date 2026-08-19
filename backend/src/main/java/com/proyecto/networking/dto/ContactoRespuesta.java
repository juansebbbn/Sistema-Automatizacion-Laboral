package com.proyecto.networking.dto;

import com.proyecto.networking.ContactoNetworking;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record ContactoRespuesta(
        UUID id,
        String nombre,
        String apellido,
        String posicionActual,
        String empresaActual,
        String ubicacion,
        String urlLinkedin,
        LocalDate primeraConexion,
        LocalDate ultimaInteraccion,
        String nivelPrioridad,
        Integer scoreAlineacion,
        String tipoContacto,
        boolean empresaObjetivo,
        String origenConexion,
        String estadoRelacion,
        String proximaAccion,
        LocalDate fechaRecordatorio,
        String notas,
        List<String> tags,
        OffsetDateTime actualizadoEn
) {

    public static ContactoRespuesta desdeEntidad(ContactoNetworking contacto) {
        return new ContactoRespuesta(
                contacto.getId(), contacto.getNombre(), contacto.getApellido(),
                contacto.getPosicionActual(), contacto.getEmpresaActual(), contacto.getUbicacion(),
                contacto.getUrlLinkedin(), contacto.getPrimeraConexion(), contacto.getUltimaInteraccion(),
                contacto.getNivelPrioridad(), contacto.getScoreAlineacion(), contacto.getTipoContacto(),
                contacto.isEmpresaObjetivo(), contacto.getOrigenConexion(), contacto.getEstadoRelacion(),
                contacto.getProximaAccion(), contacto.getFechaRecordatorio(), contacto.getNotas(),
                contacto.getTags(), contacto.getActualizadoEn()
        );
    }
}
