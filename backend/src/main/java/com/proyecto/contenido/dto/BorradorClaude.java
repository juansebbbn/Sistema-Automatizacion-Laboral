package com.proyecto.contenido.dto;

/** Forma del JSON que se le pide a Claude al generar un borrador — ver ContenidoServicio. */
public record BorradorClaude(String contenido, String guiaVisual) {
}
