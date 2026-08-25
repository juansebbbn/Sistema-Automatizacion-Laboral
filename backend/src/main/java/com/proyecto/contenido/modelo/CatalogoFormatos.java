package com.proyecto.contenido.modelo;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Catálogo fijo de formatos de contenido (documentacion/SPEC.md sección 8.4 / RESEARCH.md
 * sección 2.1) — son los checkboxes que ve el usuario, y también la clave de "carpeta" de
 * ejemplos_contenido. "visual" marca los formatos que además del copy necesitan una guía visual
 * generada (meme, infografía, cita visual — SPEC.md sección 8.4).
 */
public final class CatalogoFormatos {

    public record FormatoInfo(String valor, String etiqueta, String descripcion, boolean visual) {
    }

    private static final List<FormatoInfo> FORMATOS = List.of(
            new FormatoInfo("meme", "Meme",
                    "Imagen con humor/ironía + texto corto superpuesto sobre una situación reconocible de la industria.", true),
            new FormatoInfo("infografia", "Infografía",
                    "Documento visual con datos o pasos organizados gráficamente, foco en enseñar algo de forma escaneable.", true),
            new FormatoInfo("carrusel", "Carrusel",
                    "Documento multi-slide con una idea por slide, pensado para deslizar.", false),
            new FormatoInfo("texto_simple", "Texto simple / storytelling",
                    "Post de texto puro con una anécdota o reflexión — el formato más versátil.", false),
            new FormatoInfo("encuesta", "Encuesta",
                    "Pregunta con opciones (poll) que genera interacción de bajo esfuerzo para el lector.", false),
            new FormatoInfo("cita_visual", "Cita / quote visual",
                    "Frase corta destacada en una pieza gráfica simple.", true),
            new FormatoInfo("lista_tips", "Lista o tips",
                    "Post de texto estructurado como lista numerada de consejos o aprendizajes.", false),
            new FormatoInfo("comparacion", "Comparación / antes-después",
                    "Contraste de dos situaciones, enfoques o resultados.", false),
            new FormatoInfo("caso_real", "Caso real",
                    "Relato de un proyecto o desafío puntual con resultado — conecta con la anécdota profesional del onboarding.", false)
    );

    private static final Map<String, FormatoInfo> POR_VALOR =
            FORMATOS.stream().collect(Collectors.toMap(FormatoInfo::valor, f -> f));

    private CatalogoFormatos() {
    }

    public static List<FormatoInfo> todos() {
        return FORMATOS;
    }

    public static boolean esValido(String valor) {
        return POR_VALOR.containsKey(valor);
    }

    public static FormatoInfo obtener(String valor) {
        FormatoInfo formato = POR_VALOR.get(valor);
        if (formato == null) {
            throw new IllegalArgumentException("Formato de contenido desconocido: " + valor);
        }
        return formato;
    }
}
