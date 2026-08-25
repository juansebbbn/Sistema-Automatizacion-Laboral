package com.proyecto.contenido.modelo;

/** El binario de una imagen de ejemplo + su content type, para servirla tal cual (ContenidoControlador). */
public record ArchivoImagen(byte[] datos, String mediaType) {
}
