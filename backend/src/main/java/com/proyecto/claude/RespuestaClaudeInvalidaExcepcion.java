package com.proyecto.claude;

/** Se lanza cuando se le pidió a Claude una respuesta en JSON y lo que devolvió no parsea como tal. */
public class RespuestaClaudeInvalidaExcepcion extends RuntimeException {

    public RespuestaClaudeInvalidaExcepcion(String mensaje, Throwable causa) {
        super(mensaje, causa);
    }
}
