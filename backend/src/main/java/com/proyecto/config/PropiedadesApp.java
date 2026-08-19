package com.proyecto.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Agrupa la configuración propia de la app (namespace "app" de application.yml) en un objeto
 * tipado, en vez de repartir @Value sueltos por todo el código.
 */
@ConfigurationProperties(prefix = "app")
public class PropiedadesApp {

    private final Jwt jwt;
    private final Admin admin;
    private final Cors cors;

    public PropiedadesApp(Jwt jwt, Admin admin, Cors cors) {
        this.jwt = jwt;
        this.admin = admin;
        this.cors = cors;
    }

    public Jwt getJwt() {
        return jwt;
    }

    public Admin getAdmin() {
        return admin;
    }

    public Cors getCors() {
        return cors;
    }

    public record Jwt(String secret, long expiracionMinutos) {
    }

    public record Admin(String email, String passwordInicial) {
    }

    public record Cors(String origenPermitido) {
    }
}
