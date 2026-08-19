package com.proyecto.ofertas.fuentes;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class FiltroPorKeywordsTest {

    @Test
    void coincide_conKeywordPresenteEnAlgunCampo_esTrue() {
        assertThat(FiltroPorKeywords.coincide(List.of("backend", "java"), "Senior Java Engineer", "descripción larga")).isTrue();
    }

    @Test
    void coincide_esInsensibleAMayusculas() {
        assertThat(FiltroPorKeywords.coincide(List.of("BACKEND"), "backend engineer", "")).isTrue();
    }

    @Test
    void coincide_sinNingunaKeywordPresente_esFalse() {
        assertThat(FiltroPorKeywords.coincide(List.of("frontend"), "Backend Engineer", "Java, Spring")).isFalse();
    }

    @Test
    void coincide_sinKeywords_esTrue() {
        assertThat(FiltroPorKeywords.coincide(List.of(), "cualquier cosa")).isTrue();
    }
}
