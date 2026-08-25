package com.proyecto.ofertas.servicio;

import com.proyecto.ofertas.fuentes.OfertaExterna;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Score de compatibilidad de una oferta contra el perfil de marca personal (documentacion/SPEC.md
 * sección 9.1, punto 4). A diferencia del score de networking (sección 10.3), SPEC.md no da una
 * fórmula exacta para este — se diseñó una propia, deliberadamente barata (sin Claude) porque se
 * calcula sobre TODOS los resultados de una búsqueda para rankearlos y decidir el corte temprano
 * de la sección 9.4, no solo sobre una oferta puntual. El análisis profundo con Claude (score +
 * mensaje + contacto, sección 9.8) se reserva para cuando el usuario elige una oferta puntual.
 */
final class ScoreCompatibilidadOferta {

    private ScoreCompatibilidadOferta() {
    }

    static int calcular(OfertaExterna oferta, PerfilMarcaPersonalRespuesta perfil) {
        int score = 0;

        if (coincidePalabras(oferta.puesto(), perfil.rolBuscado())) {
            score += 40;
        }
        if (coincideConListaDeIntereses(oferta.puesto(), oferta.descripcion(), perfil.industriasInteres())
                || coincideConListaDeIntereses(oferta.puesto(), oferta.descripcion(), perfil.pilaresContenido())) {
            score += 30;
        }
        if (perfil.modalidad() != null && perfil.modalidad().equalsIgnoreCase(oferta.modalidad())) {
            score += 20;
        }
        if (coincidePais(oferta, perfil)) {
            score += 10;
        }

        return score;
    }

    private static boolean coincidePalabras(String texto, String referencia) {
        if (texto == null || referencia == null || referencia.isBlank()) {
            return false;
        }
        String textoNormalizado = texto.toLowerCase();
        return palabrasSignificativas(referencia).stream().anyMatch(textoNormalizado::contains);
    }

    private static boolean coincideConListaDeIntereses(String puesto, String descripcion, List<String> intereses) {
        if (intereses == null || intereses.isEmpty()) {
            return false;
        }
        String textoCombinado = ((puesto == null ? "" : puesto) + " " + (descripcion == null ? "" : descripcion)).toLowerCase();
        return intereses.stream()
                .filter(i -> i != null && !i.isBlank())
                .anyMatch(i -> textoCombinado.contains(i.toLowerCase()));
    }

    private static boolean coincidePais(OfertaExterna oferta, PerfilMarcaPersonalRespuesta perfil) {
        boolean coincidePorPais = oferta.pais() != null && perfil.paisesInteres() != null
                && perfil.paisesInteres().stream().anyMatch(p -> p != null && p.equalsIgnoreCase(oferta.pais()));
        boolean coincidePorRegion = oferta.region() != null && perfil.regionesInteres() != null
                && perfil.regionesInteres().stream().anyMatch(r -> r != null && r.equalsIgnoreCase(oferta.region()));
        return coincidePorPais || coincidePorRegion;
    }

    private static Set<String> palabrasSignificativas(String texto) {
        return Arrays.stream(texto.toLowerCase().split("\\W+"))
                .filter(p -> p.length() > 2)
                .collect(Collectors.toSet());
    }
}
