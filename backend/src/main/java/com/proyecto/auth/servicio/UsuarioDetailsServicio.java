package com.proyecto.auth.servicio;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import com.proyecto.auth.repositorio.UsuarioRepository;
import com.proyecto.auth.modelo.Usuario;

/**
 * Puente entre la entidad Usuario y el modelo de autenticación de Spring Security.
 * No hay roles/autoridades porque es un solo usuario con acceso total a su propia app.
 */
@Service
public class UsuarioDetailsServicio implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioDetailsServicio(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + email));

        return User.withUsername(usuario.getEmail())
                .password(usuario.getPasswordHash())
                .authorities("USUARIO")
                .build();
    }
}
