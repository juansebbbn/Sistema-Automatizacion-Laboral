package com.proyecto.networking.dto;

/** Lo que ve el usuario después de subir el Connections.csv (SPEC.md sección 10.1). */
public record ResumenImportacion(int contactosNuevos, int contactosActualizados, int filasIgnoradas) {
}
