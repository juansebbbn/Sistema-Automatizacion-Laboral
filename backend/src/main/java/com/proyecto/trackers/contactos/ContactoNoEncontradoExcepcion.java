package com.proyecto.trackers.contactos;

public class ContactoNoEncontradoExcepcion extends RuntimeException {

    public ContactoNoEncontradoExcepcion(String mensaje) {
        super(mensaje);
    }
}
