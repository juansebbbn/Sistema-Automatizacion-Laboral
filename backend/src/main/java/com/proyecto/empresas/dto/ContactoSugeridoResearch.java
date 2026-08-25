package com.proyecto.empresas.dto;

/** Un contacto que Claude encontró mencionado públicamente en relación a la empresa — nunca se crea solo, el usuario lo confirma como ContactoEmpresa. */
public record ContactoSugeridoResearch(String nombre, String cargo, String fuenteUrl) {
}
