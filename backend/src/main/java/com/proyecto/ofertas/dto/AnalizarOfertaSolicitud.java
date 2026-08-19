package com.proyecto.ofertas.dto;

/**
 * Al menos uno de los dos campos debe venir con contenido (SPEC.md sección 9.6): `texto` para
 * links de LinkedIn o texto pegado directo, `url` para links de cualquier otra plataforma (el
 * backend hace un fetch puntual de esa página, nunca de LinkedIn — principio rector, SPEC.md
 * sección 1).
 */
public record AnalizarOfertaSolicitud(String texto, String url) {
}
