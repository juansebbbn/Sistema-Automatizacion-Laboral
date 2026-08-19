package com.proyecto.auditor.dto;

/** Forma del JSON que se le pide a Claude en el prompt de sistema del auditor — ver AuditorServicio. */
public record EvaluacionClaude(String estado, String sugerencia, String comentario) {
}
