package com.proyecto.auth.dto;

import java.time.OffsetDateTime;

/** Datos de la cuenta del usuario autenticado, para la página "Mi cuenta" del frontend. */
public record UsuarioActualResponse(String email, OffsetDateTime creadoEn) {
}
