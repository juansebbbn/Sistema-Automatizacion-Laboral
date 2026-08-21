package com.proyecto.contenido.youtube;

/** El link pegado no tiene forma de URL de YouTube reconocible — 400, cubierto por el manejador genérico de IllegalArgumentException. */
public class UrlYoutubeInvalidaExcepcion extends IllegalArgumentException {
    public UrlYoutubeInvalidaExcepcion(String mensaje) {
        super(mensaje);
    }
}
