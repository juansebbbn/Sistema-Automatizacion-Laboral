package com.proyecto.ofertas.excepcion;

public class KeywordNoEncontradaExcepcion extends RuntimeException {
    public KeywordNoEncontradaExcepcion(String mensaje) {
        super(mensaje);
    }
}
