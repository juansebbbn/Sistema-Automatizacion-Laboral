package com.proyecto.auth;

import com.proyecto.auth.dto.LoginRequest;
import com.proyecto.auth.dto.LoginResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Único endpoint de autenticación de la app (usuario único, sin registro público — SPEC.md sección 3).
 */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación")
public class AuthControlador {

    private final AuthenticationManager authenticationManager;
    private final JwtServicio jwtServicio;

    public AuthControlador(AuthenticationManager authenticationManager, JwtServicio jwtServicio) {
        this.authenticationManager = authenticationManager;
        this.jwtServicio = jwtServicio;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        } catch (BadCredentialsException excepcion) {
            return ResponseEntity.status(401).build();
        }

        String token = jwtServicio.generarToken(request.email());
        return ResponseEntity.ok(new LoginResponse(token));
    }
}
