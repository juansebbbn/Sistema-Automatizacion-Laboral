package com.proyecto.trackers.contactos.dto;

/** Forma del JSON que le pide a Claude el análisis de un perfil de LinkedIn pegado por el usuario. */
public record AnalisisPerfilRespuesta(
        int scoreCompatibilidad,
        String porQueValeLaPena,
        String comoAbordarlo,
        String mensajeApertura
) {
}
