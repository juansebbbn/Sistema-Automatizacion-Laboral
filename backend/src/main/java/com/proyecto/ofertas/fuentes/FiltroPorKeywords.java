package com.proyecto.ofertas.fuentes;

import java.util.List;

/**
 * Los feeds gratuitos (Arbeitnow, RemoteOK) no tienen un parámetro de búsqueda confiable en su
 * API pública, así que el filtrado por keyword se hace del lado del backend: alcanza al volumen
 * de resultados que devuelven estos feeds (cientos, no miles).
 */
final class FiltroPorKeywords {

    private FiltroPorKeywords() {
    }

    static boolean coincide(List<String> keywords, String... camposDondeBuscar) {
        if (keywords == null || keywords.isEmpty()) {
            return true;
        }
        String textoCombinado = String.join(" ", camposDondeBuscar).toLowerCase();
        return keywords.stream()
                .filter(k -> k != null && !k.isBlank())
                .anyMatch(k -> textoCombinado.contains(k.toLowerCase()));
    }
}
