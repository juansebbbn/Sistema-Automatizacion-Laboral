package com.proyecto.contenido.servicio;

import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import com.proyecto.contenido.modelo.EjemploContenido;

/**
 * Filtro de segundo nivel de la biblioteca few-shot (documentacion/SPEC.md sección 8.4): dentro
 * de los ejemplos ya filtrados por formato, prioriza los que tengan el pilar_contenido más
 * cercano al tema pedido. No hace falta un modelo de embeddings para esto — con conjuntos chicos
 * (5-10 ejemplos por formato, SPEC.md sección 8.3) alcanza con contar palabras en común entre el
 * tema y el pilar de cada ejemplo; es determinístico, gratis, y suficientemente bueno para el
 * volumen de datos de este proyecto.
 */
final class SelectorEjemplos {

    private static final Pattern SEPARADOR_PALABRAS = Pattern.compile("\\W+");
    private static final Set<String> PALABRAS_VACIAS = Set.of(
            "de", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o", "en", "a",
            "con", "para", "por", "que", "del", "al", "mi", "tu", "su");

    private SelectorEjemplos() {
    }

    static List<EjemploContenido> seleccionarRelevantes(List<EjemploContenido> ejemplos, String tema, int maximo) {
        Set<String> palabrasDelTema = extraerPalabras(tema);

        return ejemplos.stream()
                .sorted(Comparator.comparingInt(
                        (EjemploContenido ejemplo) -> puntuar(ejemplo, palabrasDelTema)).reversed())
                .limit(maximo)
                .toList();
    }

    private static int puntuar(EjemploContenido ejemplo, Set<String> palabrasDelTema) {
        if (ejemplo.getPilarContenido() == null || palabrasDelTema.isEmpty()) {
            return 0;
        }
        Set<String> palabrasDelPilar = extraerPalabras(ejemplo.getPilarContenido());
        return (int) palabrasDelPilar.stream().filter(palabrasDelTema::contains).count();
    }

    private static Set<String> extraerPalabras(String texto) {
        if (texto == null || texto.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(SEPARADOR_PALABRAS.split(texto.toLowerCase()))
                .filter(palabra -> palabra.length() > 2 && !PALABRAS_VACIAS.contains(palabra))
                .collect(Collectors.toSet());
    }
}
