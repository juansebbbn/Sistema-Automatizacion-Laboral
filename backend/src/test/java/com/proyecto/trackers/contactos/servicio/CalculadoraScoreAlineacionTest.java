package com.proyecto.trackers.contactos.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import com.proyecto.trackers.contactos.modelo.Contacto;

class CalculadoraScoreAlineacionTest {

    private static final LocalDate HOY = LocalDate.of(2026, 8, 20);

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Mercado Libre", "Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 0,
                OffsetDateTime.now());
    }

    private static Contacto contactoBase() {
        Contacto contacto = new Contacto();
        contacto.setNombre("Ada");
        return contacto;
    }

    @Test
    void calcular_conEmpresaQueCoincideConInteresDelPerfil_suma40() {
        Contacto contacto = contactoBase();
        contacto.setEmpresa("Mercado Libre");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(40);
    }

    @Test
    void calcular_conContextoDeReclutamiento_suma30() {
        Contacto contacto = contactoBase();
        contacto.setContexto("Tech Recruiter");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(30);
    }

    @Test
    void calcular_conContextoQueComparteRolBuscado_suma30() {
        Contacto contacto = contactoBase();
        contacto.setContexto("Senior Backend Engineer");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(30);
    }

    @Test
    void calcular_conRelacionMentor_suma20() {
        Contacto contacto = contactoBase();
        contacto.setRelacion("mentor");

        int score = CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY);

        assertThat(score).isEqualTo(20);
    }

    @Test
    void calcular_conInteraccionPrevia_suma10() {
        int score = CalculadoraScoreAlineacion.calcular(contactoBase(), perfilDePrueba(), true, HOY);

        assertThat(score).isEqualTo(10);
    }

    @Test
    void calcular_conContactoReciente_suma10_yConContactoViejo_noSuma() {
        Contacto reciente = contactoBase();
        reciente.setUltimoContacto(HOY.minusMonths(1));

        Contacto viejo = contactoBase();
        viejo.setUltimoContacto(HOY.minusYears(3));

        assertThat(CalculadoraScoreAlineacion.calcular(reciente, perfilDePrueba(), false, HOY)).isEqualTo(10);
        assertThat(CalculadoraScoreAlineacion.calcular(viejo, perfilDePrueba(), false, HOY)).isZero();
    }

    @Test
    void calcular_sinNingunaCoincidencia_esCero() {
        Contacto contacto = contactoBase();
        contacto.setEmpresa("Empresa sin relación");
        contacto.setContexto("Diseñador gráfico");

        assertThat(CalculadoraScoreAlineacion.calcular(contacto, perfilDePrueba(), false, HOY)).isZero();
    }
}
