package com.proyecto.auth;

import com.proyecto.config.PropiedadesApp;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Crea la única fila de "usuarios" a partir de ADMIN_EMAIL / ADMIN_PASSWORD_INICIAL (application.yml)
 * si la tabla está vacía. No hay pantalla de registro porque la app es de un solo usuario
 * (SPEC.md sección 3) — este es el único punto de entrada de credenciales iniciales.
 */
@Component
public class BootstrapUsuarioAdmin implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(BootstrapUsuarioAdmin.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final PropiedadesApp propiedadesApp;

    public BootstrapUsuarioAdmin(UsuarioRepository usuarioRepository,
                                  PasswordEncoder passwordEncoder,
                                  PropiedadesApp propiedadesApp) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.propiedadesApp = propiedadesApp;
    }

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() > 0) {
            return;
        }

        String email = propiedadesApp.getAdmin().email();
        String passwordHash = passwordEncoder.encode(propiedadesApp.getAdmin().passwordInicial());
        usuarioRepository.save(new Usuario(email, passwordHash));

        log.info("Usuario único creado ({}). Cambiá ADMIN_PASSWORD_INICIAL en el entorno "
                + "una vez que hayas iniciado sesión por primera vez.", email);
    }
}
