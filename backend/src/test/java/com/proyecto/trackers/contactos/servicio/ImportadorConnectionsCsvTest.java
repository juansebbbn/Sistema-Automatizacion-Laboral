package com.proyecto.trackers.contactos.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.Month;
import org.junit.jupiter.api.Test;

class ImportadorConnectionsCsvTest {

    private static java.io.InputStream flujo(String contenido) {
        return new ByteArrayInputStream(contenido.getBytes(StandardCharsets.UTF_8));
    }

    @Test
    void parsear_saltaElPreambuloDeNotasYLeeLosContactos() {
        String csv = """
                Notes:
                "Este archivo contiene tus conexiones de primer grado."


                First Name,Last Name,URL,Email Address,Company,Position,Connected On
                Ada,Lovelace,https://linkedin.com/in/ada,,Analytical Engines Inc,Backend Engineer,15 Jan 2023
                """;

        var contactos = ImportadorConnectionsCsv.parsear(flujo(csv));

        assertThat(contactos).hasSize(1);
        assertThat(contactos.get(0).nombre()).isEqualTo("Ada");
        assertThat(contactos.get(0).apellido()).isEqualTo("Lovelace");
        assertThat(contactos.get(0).empresa()).isEqualTo("Analytical Engines Inc");
        assertThat(contactos.get(0).conectadoEl()).isEqualTo(LocalDate.of(2023, Month.JANUARY, 15));
    }

    @Test
    void parsear_conFilaSinNombre_laIgnora() {
        String csv = """
                First Name,Last Name,URL,Email Address,Company,Position,Connected On
                ,Sin Nombre,https://linkedin.com/in/x,,Empresa,Puesto,15 Jan 2023
                Grace,Hopper,https://linkedin.com/in/grace,,Navy,Almirante,10 Feb 2020
                """;

        var contactos = ImportadorConnectionsCsv.parsear(flujo(csv));

        assertThat(contactos).hasSize(1);
        assertThat(contactos.get(0).nombre()).isEqualTo("Grace");
    }

    @Test
    void parsear_conFechaEnFormatoNoReconocido_dejaLaFechaEnNull() {
        String csv = """
                First Name,Last Name,URL,Email Address,Company,Position,Connected On
                Linus,Torvalds,https://linkedin.com/in/linus,,Linux Foundation,Kernel Maintainer,fecha-rara
                """;

        var contactos = ImportadorConnectionsCsv.parsear(flujo(csv));

        assertThat(contactos.get(0).conectadoEl()).isNull();
    }

    @Test
    void parsear_sinLineaDeEncabezado_devuelveListaVacia() {
        var contactos = ImportadorConnectionsCsv.parsear(flujo("esto no es un csv de linkedin"));

        assertThat(contactos).isEmpty();
    }
}
