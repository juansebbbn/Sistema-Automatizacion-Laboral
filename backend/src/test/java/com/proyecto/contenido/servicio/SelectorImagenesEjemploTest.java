package com.proyecto.contenido.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import com.proyecto.contenido.modelo.ImagenEjemploContenido;

class SelectorImagenesEjemploTest {

    private static ImagenEjemploContenido imagen(OffsetDateTime creadoEn) {
        ImagenEjemploContenido imagen = new ImagenEjemploContenido();
        imagen.setId(UUID.randomUUID());
        imagen.setFormato("meme");
        imagen.setRutaArchivo("meme/" + UUID.randomUUID() + ".png");
        imagen.setMediaType("image/png");
        imagen.setCreadoEn(creadoEn);
        return imagen;
    }

    @Test
    void seleccionarRelevantes_priorizaLaImagenConMasPreferenciaDeEsteUsuario() {
        ImagenEjemploContenido masPreferida = imagen(OffsetDateTime.now().minusDays(10));
        ImagenEjemploContenido menosPreferida = imagen(OffsetDateTime.now());
        var preferencias = Map.of(masPreferida.getId(), 5, menosPreferida.getId(), 1);

        var resultado = SelectorImagenesEjemplo.seleccionarRelevantes(
                List.of(menosPreferida, masPreferida), preferencias, 2);

        assertThat(resultado.get(0)).isEqualTo(masPreferida);
    }

    @Test
    void seleccionarRelevantes_sinPreferenciasMarcadas_priorizaLaMasReciente() {
        ImagenEjemploContenido vieja = imagen(OffsetDateTime.now().minusDays(5));
        ImagenEjemploContenido reciente = imagen(OffsetDateTime.now());

        var resultado = SelectorImagenesEjemplo.seleccionarRelevantes(List.of(vieja, reciente), Map.of(), 2);

        assertThat(resultado.get(0)).isEqualTo(reciente);
    }

    @Test
    void seleccionarRelevantes_respetaElMaximo() {
        var imagenes = List.of(imagen(OffsetDateTime.now()), imagen(OffsetDateTime.now()), imagen(OffsetDateTime.now()));

        var resultado = SelectorImagenesEjemplo.seleccionarRelevantes(imagenes, Map.of(), 2);

        assertThat(resultado).hasSize(2);
    }
}
