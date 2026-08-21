package com.proyecto.contenido.dto;

import jakarta.validation.constraints.NotBlank;

public record PromptYoutubeSolicitud(@NotBlank String url) {
}
