package com.proyecto.auth.servicio;

import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import com.proyecto.auth.repositorio.UsuarioRepository;
import com.proyecto.auth.modelo.Usuario;

/**
 * Resuelve el usuario autenticado de la request actual. JwtFiltroAutenticacion ya dejó el email
 * (subject del JWT) cargado en el SecurityContext como el username de la autenticación — este
 * componente es el único punto donde el resto de los módulos (onboarding, auditor, contenido,
 * networking, ofertas) traduce eso a un usuario_id real para escribir/leer solo sus propios datos.
 *
 * Se resuelve con una consulta a "usuarios" por email en vez de embeber el id en el JWT para no
 * tocar JwtServicio/JwtFiltroAutenticacion — el costo de una consulta extra por request es
 * despreciable para el volumen de tráfico de esta app (SPEC.md sección 3).
 */
@Component
public class ContextoUsuarioActual {

    private final UsuarioRepository usuarioRepository;

    public ContextoUsuarioActual(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public UUID usuarioId() {
        return usuarioActual().getId();
    }

    public Usuario usuarioActual() {
        Authentication autenticacion = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacion == null || !autenticacion.isAuthenticated()) {
            throw new IllegalStateException("No hay un usuario autenticado en el contexto actual.");
        }
        String email = autenticacion.getName();
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("El usuario autenticado (" + email + ") ya no existe."));
    }
}
