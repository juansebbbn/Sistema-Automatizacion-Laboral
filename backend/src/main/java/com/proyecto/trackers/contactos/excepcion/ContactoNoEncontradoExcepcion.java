package com.proyecto.trackers.contactos.excepcion;

public class ContactoNoEncontradoExcepcion extends RuntimeException {

    public ContactoNoEncontradoExcepcion(String mensaje) {
        super(mensaje);
    }
}
