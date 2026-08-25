package com.proyecto.empresas.excepcion;

public class EmpresaNoEncontradaExcepcion extends RuntimeException {

    public EmpresaNoEncontradaExcepcion(String mensaje) {
        super(mensaje);
    }
}
