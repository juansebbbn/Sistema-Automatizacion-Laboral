package com.proyecto.auth.servicio;

import com.proyecto.config.PropiedadesApp;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import com.proyecto.auth.repositorio.UsuarioRepository;
import com.proyecto.auth.modelo.Usuario;

/**
 * Crea un usuario admin a partir de ADMIN_EMAIL / ADMIN_PASSWORD_INICIAL (application.yml) si la
 * tabla "usuarios" está vacía. Desde que la app es multi-usuario (CAMBIOS.md, 19/08/2026) esto ya
 * no es el único punto de alta — es solo una conveniencia para no arrancar un entorno nuevo (dev
 * o el primer deploy) sin ninguna cuenta y tener que pasar por el registro público a mano.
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
