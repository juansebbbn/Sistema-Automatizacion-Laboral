package com.proyecto.networking;

public class ContactoNoEncontradoExcepcion extends RuntimeException {

    public ContactoNoEncontradoExcepcion(String mensaje) {
        super(mensaje);
    }
}
