package com.proyecto.auth.excepcion;

/** Se lanza al intentar registrar un email que ya tiene una cuenta. */
public class EmailYaRegistradoExcepcion extends RuntimeException {

    public EmailYaRegistradoExcepcion(String mensaje) {
        super(mensaje);
    }
}
