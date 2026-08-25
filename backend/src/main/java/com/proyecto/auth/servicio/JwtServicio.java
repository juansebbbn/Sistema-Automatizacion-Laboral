package com.proyecto.auth.servicio;

import com.proyecto.config.PropiedadesApp;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/**
 * Genera y valida los JWT de sesión. Vida del token: 7 días (ver justificación en
 * documentacion/SPEC.md sección 3 — desviación intencional del esquema típico de refresh corto,
 * aceptable porque es una app personal de un solo usuario y bajo tráfico).
 */
@Service
public class JwtServicio {

    private final SecretKey claveFirma;
    private final long expiracionMinutos;

    public JwtServicio(PropiedadesApp propiedadesApp) {
        this.claveFirma = Keys.hmacShaKeyFor(
                propiedadesApp.getJwt().secret().getBytes(StandardCharsets.UTF_8));
        this.expiracionMinutos = propiedadesApp.getJwt().expiracionMinutos();
    }

    public String generarToken(String email) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .subject(email)
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plus(expiracionMinutos, ChronoUnit.MINUTES)))
                .signWith(claveFirma)
                .compact();
    }

    /**
     * Devuelve el email (subject) del token si es válido, o null si expiró / fue manipulado.
     */
    public String validarYExtraerEmail(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(claveFirma)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return claims.getSubject();
        } catch (JwtException | IllegalArgumentException excepcion) {
            return null;
        }
    }
}
