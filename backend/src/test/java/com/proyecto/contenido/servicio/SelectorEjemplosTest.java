package com.proyecto.contenido.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import com.proyecto.contenido.modelo.EjemploContenido;

class SelectorEjemplosTest {

    private static EjemploContenido ejemploConPilar(String pilar) {
        EjemploContenido ejemplo = new EjemploContenido();
        ejemplo.setFormato("texto_simple");
        ejemplo.setPilarContenido(pilar);
        ejemplo.setContenido("contenido de ejemplo sobre " + pilar);
        ejemplo.setOrigen("curado_manual");
        return ejemplo;
    }

    @Test
    void seleccionarRelevantes_priorizaElEjemploConPilarMasCercanoAlTema() {
        EjemploContenido sobreArquitectura = ejemploConPilar("arquitectura de software escalable");
        EjemploContenido sobreNetworking = ejemploConPilar("networking y contactos profesionales");

        var resultado = SelectorEjemplos.seleccionarRelevantes(
                List.of(sobreNetworking, sobreArquitectura), "cómo diseñar una arquitectura escalable", 2);

        assertThat(resultado.get(0)).isEqualTo(sobreArquitectura);
    }

    @Test
    void seleccionarRelevantes_respetaElMaximo() {
        var ejemplos = List.of(ejemploConPilar("java"), ejemploConPilar("java"), ejemploConPilar("java"));

        var resultado = SelectorEjemplos.seleccionarRelevantes(ejemplos, "java", 2);

        assertThat(resultado).hasSize(2);
    }

    @Test
    void seleccionarRelevantes_temaConPalabrasRepetidasNoRompe() {
        var ejemplos = List.of(ejemploConPilar("java java java"));

        var resultado = SelectorEjemplos.seleccionarRelevantes(ejemplos, "java java java java", 5);

        assertThat(resultado).hasSize(1);
    }

    @Test
    void seleccionarRelevantes_sinPilarContenido_noFallaYQuedaAlFinal() {
        EjemploContenido sinPilar = ejemploConPilar(null);
        EjemploContenido conPilar = ejemploConPilar("liderazgo técnico");

        var resultado = SelectorEjemplos.seleccionarRelevantes(List.of(sinPilar, conPilar), "liderazgo", 2);

        assertThat(resultado.get(0)).isEqualTo(conPilar);
    }
}
