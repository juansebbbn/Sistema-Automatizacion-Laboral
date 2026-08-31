package com.proyecto.trackers.contactos.dto;

import jakarta.validation.constraints.NotBlank;

/** Texto de un perfil de LinkedIn pegado a mano por el usuario — nunca se hace fetch ni scraping (principio rector). */
public record AnalizarPerfilSolicitud(@NotBlank String texto) {
}
