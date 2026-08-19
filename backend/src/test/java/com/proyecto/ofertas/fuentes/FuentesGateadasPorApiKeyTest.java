package com.proyecto.ofertas.fuentes;

import static org.assertj.core.api.Assertions.assertThat;

import com.proyecto.config.PropiedadesFuentesOfertas;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * Cubre la regla de "sin API key, la fuente se saltea con gracia" (documentacion/SPEC.md sección
 * 9.4) para las fuentes que la necesitan — sin hacer ninguna llamada de red real.
 */
class FuentesGateadasPorApiKeyTest {

    private static final PropiedadesFuentesOfertas SIN_KEYS =
            new PropiedadesFuentesOfertas(null, null, null, null, null, null);

    private static final PropiedadesFuentesOfertas CON_ADZUNA =
            new PropiedadesFuentesOfertas(null, null, "id-de-prueba", "key-de-prueba", null, null);

    @Test
    void adzuna_sinCredenciales_noEstaDisponible() {
        AdzunaCliente cliente = new AdzunaCliente(WebClient.builder(), SIN_KEYS);

        assertThat(cliente.estaDisponible()).isFalse();
    }

    @Test
    void adzuna_conCredenciales_estaDisponible() {
        AdzunaCliente cliente = new AdzunaCliente(WebClient.builder(), CON_ADZUNA);

        assertThat(cliente.estaDisponible()).isTrue();
    }

    @Test
    void adzuna_conPaisNoSoportado_devuelveVacioSinLlamarALaApi() {
        AdzunaCliente cliente = new AdzunaCliente(WebClient.builder(), CON_ADZUNA);

        var resultado = cliente.buscar(List.of("java"), "asia", "japon").block();

        assertThat(resultado).isEmpty();
    }

    @Test
    void jooble_sinApiKey_noEstaDisponibleYDevuelveVacio() {
        JoobleCliente cliente = new JoobleCliente(WebClient.builder(), SIN_KEYS);

        assertThat(cliente.estaDisponible()).isFalse();
        assertThat(cliente.buscar(List.of("java"), "latam", "AR").block()).isEmpty();
    }

    @Test
    void getOnBoardYTorre_nuncaEstanDisponiblesTodavia() {
        assertThat(new GetOnBoardCliente(SIN_KEYS).estaDisponible()).isFalse();
        assertThat(new TorreCliente(SIN_KEYS).estaDisponible()).isFalse();
    }
}
