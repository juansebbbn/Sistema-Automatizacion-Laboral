package com.proyecto.ofertas.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import com.proyecto.ofertas.fuentes.OfertaExterna;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ScoreCompatibilidadOfertaTest {

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                null, List.of("Arquitectura"), null, null, null, null, null, null, null, null, null,
                null, null, null, null, null, 0, OffsetDateTime.now());
    }

    private static OfertaExterna ofertaConCampos(String puesto, String descripcion, String modalidad,
                                                   String pais, String region) {
        return new OfertaExterna("id-1", "Empresa X", puesto, descripcion, "https://x.com",
                pais, region, modalidad, null, null, "otras", "fuente-x");
    }

    @Test
    void calcular_ofertaQueCoincideEnTodo_sumaElMaximo() {
        var oferta = ofertaConCampos("Backend Engineer", "Buscamos experiencia en Fintech y Arquitectura", "remoto", "AR", "latam");

        assertThat(ScoreCompatibilidadOferta.calcular(oferta, perfilDePrueba())).isEqualTo(100);
    }

    @Test
    void calcular_ofertaSinNingunaCoincidencia_esCero() {
        var oferta = ofertaConCampos("Diseñador gráfico", "Buscamos experiencia en branding", "presencial", "JP", "asia");

        assertThat(ScoreCompatibilidadOferta.calcular(oferta, perfilDePrueba())).isZero();
    }

    @Test
    void calcular_soloCoincideElRol_suma40() {
        var oferta = ofertaConCampos("Senior Backend Engineer", "Sin relación con los intereses", "presencial", "JP", "asia");

        assertThat(ScoreCompatibilidadOferta.calcular(oferta, perfilDePrueba())).isEqualTo(40);
    }
}
