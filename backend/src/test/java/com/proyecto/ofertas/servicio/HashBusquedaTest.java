package com.proyecto.ofertas.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class HashBusquedaTest {

    @Test
    void calcular_mismasKeywordsEnDistintoOrden_daElMismoHash() {
        String hash1 = HashBusqueda.calcular(List.of("java", "backend"), "latam", "AR");
        String hash2 = HashBusqueda.calcular(List.of("backend", "java"), "latam", "AR");

        assertThat(hash1).isEqualTo(hash2);
    }

    @Test
    void calcular_conRegionOPaisDistinto_daHashDistinto() {
        String hash1 = HashBusqueda.calcular(List.of("java"), "latam", "AR");
        String hash2 = HashBusqueda.calcular(List.of("java"), "latam", "MX");

        assertThat(hash1).isNotEqualTo(hash2);
    }

    @Test
    void calcular_esInsensibleAMayusculas() {
        String hash1 = HashBusqueda.calcular(List.of("Java"), "LATAM", "ar");
        String hash2 = HashBusqueda.calcular(List.of("java"), "latam", "AR");

        assertThat(hash1).isEqualTo(hash2);
    }
}
