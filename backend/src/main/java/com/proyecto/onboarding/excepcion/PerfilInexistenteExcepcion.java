package com.proyecto.onboarding.excepcion;

/** Se lanza cuando se pide el perfil antes de que el usuario haya completado el bloque 1. */
public class PerfilInexistenteExcepcion extends RuntimeException {

    public PerfilInexistenteExcepcion(String mensaje) {
        super(mensaje);
    }
}
