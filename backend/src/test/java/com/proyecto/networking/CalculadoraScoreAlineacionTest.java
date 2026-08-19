package com.proyecto.networking;

import static org.assertj.core.api.Assertions.assertThat;

import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CalculadoraScoreAlineacionTest {

    private static final LocalDate HOY = LocalDate.of(2026, 8, 18);

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Mercado Libre", "Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 0,
                OffsetDateTime.now());
    }

    private static ContactoNetworking contactoBase() {
        ContactoNetworking contacto = new ContactoNetworking();
        contacto.setNombre("Ada");
        return contacto;
    }

    @Test
    void calcular_conEmpresaQueCoincideConInteresDelPerfil_suma40() {
        ContactoNetworking contacto = contactoBase();
        contacto.setEmpresaActual("Mercado Libre");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(40);
    }

    @Test
    void calcular_conPosicionDeReclutamiento_suma30() {
        ContactoNetworking contacto = contactoBase();
        contacto.setPosicionActual("Tech Recruiter");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(30);
    }

    @Test
    void calcular_conPosicionQueComparteRolBuscado_suma30() {
        ContactoNetworking contacto = contactoBase();
        contacto.setPosicionActual("Senior Backend Engineer");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(30);
    }

    @Test
    void calcular_conTipoContactoReclutador_suma20() {
        ContactoNetworking contacto = contactoBase();
        contacto.setTipoContacto("reclutador");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(20);
    }

    @Test
    void calcular_conInteraccionPrevia_suma10() {
        int score = CalculadoraScoreAlineacion.calcular(contactoBase(), perfilDePrueba(), true, HOY);

        assertThat(score).isEqualTo(10);
    }

    @Test
    void calcular_conConexionReciente_suma10_yConConexionVieja_noSuma() {
        ContactoNetworking reciente = contactoBase();
        reciente.setPrimeraConexion(HOY.minusMonths(1));

        ContactoNetworking vieja = contactoBase();
        vieja.setPrimeraConexion(HOY.minusYears(3));

        assertThat(CalculadoraScoreAlineacion.calcular(reciente, perfilDePrueba(), false, HOY)).isEqualTo(10);
        assertThat(CalculadoraScoreAlineacion.calcular(vieja, perfilDePrueba(), false, HOY)).isZero();
    }

    @Test
    void calcular_sinNingunaCoincidencia_esCero() {
        ContactoNetworking contacto = contactoBase();
        contacto.setEmpresaActual("Empresa sin relación");
        contacto.setPosicionActual("Diseñador gráfico");

        assertThat(CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY)).isZero();
    }

    @Test
    void sugerirNivelPrioridad_clasificaSegunLosUmbrales() {
        assertThat(CalculadoraScoreAlineacion.sugerirNivelPrioridad(70)).isEqualTo("alta");
        assertThat(CalculadoraScoreAlineacion.sugerirNivelPrioridad(40)).isEqualTo("media");
        assertThat(CalculadoraScoreAlineacion.sugerirNivelPrioridad(10)).isEqualTo("baja");
    }
}
