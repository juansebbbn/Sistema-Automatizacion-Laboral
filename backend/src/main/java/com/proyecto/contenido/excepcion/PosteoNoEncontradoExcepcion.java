package com.proyecto.contenido.excepcion;

/** Se lanza al intentar marcar como usado/descartado un posteo con un id que no existe. */
public class PosteoNoEncontradoExcepcion extends RuntimeException {

    public PosteoNoEncontradoExcepcion(String mensaje) {
        super(mensaje);
    }
}
