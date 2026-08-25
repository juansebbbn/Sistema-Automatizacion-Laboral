package com.proyecto.empresas.dto;

import com.proyecto.empresas.modelo.ContactoEmpresa;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ContactoEmpresaRespuesta(
        UUID id,
        String nombre,
        String cargo,
        String email,
        String telefono,
        String linkedinUrl,
        OffsetDateTime creadoEn
) {
    public static ContactoEmpresaRespuesta desdeEntidad(ContactoEmpresa contacto) {
        return new ContactoEmpresaRespuesta(
                contacto.getId(), contacto.getNombre(), contacto.getCargo(), contacto.getEmail(),
                contacto.getTelefono(), contacto.getLinkedinUrl(), contacto.getCreadoEn());
    }
}
