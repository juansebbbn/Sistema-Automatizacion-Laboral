package com.proyecto.contenido.dto;

/**
 * @param fuente "transcripcion" (señal fuerte, subtítulos reales del video) o "metadata" (señal
 *               más débil, cuando el video no tenía subtítulos disponibles — el frontend lo usa
 *               para avisarle al usuario que el prompt puede ser menos preciso).
 */
public record PromptYoutubeRespuesta(String prompt, String fuente, String tituloVideo) {
}
