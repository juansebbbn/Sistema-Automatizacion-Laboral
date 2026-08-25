package com.proyecto.claude.excepcion;

/** Se lanza cuando falta ANTHROPIC_API_KEY — evita que un 401 críptico de la API externa llegue al frontend. */
public class ClaudeNoConfiguradoExcepcion extends RuntimeException {

    public ClaudeNoConfiguradoExcepcion(String mensaje) {
        super(mensaje);
    }
}
