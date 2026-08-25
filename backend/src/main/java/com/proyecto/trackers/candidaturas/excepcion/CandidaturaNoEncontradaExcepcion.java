package com.proyecto.trackers.candidaturas.excepcion;

public class CandidaturaNoEncontradaExcepcion extends RuntimeException {

    public CandidaturaNoEncontradaExcepcion(String mensaje) {
        super(mensaje);
    }
}
