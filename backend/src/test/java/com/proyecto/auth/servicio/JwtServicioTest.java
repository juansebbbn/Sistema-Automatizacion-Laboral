package com.proyecto.auth.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import com.proyecto.config.PropiedadesApp;
import org.junit.jupiter.api.Test;

class JwtServicioTest {

    private final PropiedadesApp propiedadesApp = new PropiedadesApp(
            new PropiedadesApp.Jwt("secreto-de-prueba-de-al-menos-256-bits-para-firmar-el-token", 10),
            new PropiedadesApp.Admin("admin@ejemplo.com", "cambiame"),
            new PropiedadesApp.Cors("http://localhost:3000"));

    private final JwtServicio jwtServicio = new JwtServicio(propiedadesApp);

    @Test
    void generarYValidarToken_devuelveElEmailOriginal() {
        String token = jwtServicio.generarToken("usuario@ejemplo.com");

        String emailExtraido = jwtServicio.validarYExtraerEmail(token);

        assertThat(emailExtraido).isEqualTo("usuario@ejemplo.com");
    }

    @Test
    void validarToken_conTokenInvalido_devuelveNull() {
        String emailExtraido = jwtServicio.validarYExtraerEmail("esto-no-es-un-jwt-valido");

        assertThat(emailExtraido).isNull();
    }
}
