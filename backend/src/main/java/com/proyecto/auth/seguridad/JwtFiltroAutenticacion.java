package com.proyecto.auth.seguridad;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import com.proyecto.auth.servicio.JwtServicio;
import com.proyecto.auth.servicio.UsuarioDetailsServicio;

/**
 * Lee el JWT del header Authorization (Bearer) en cada request y, si es válido, autentica al
 * usuario en el SecurityContext. El frontend nunca ve este header directo: Next.js lo agrega
 * server-side a partir de la cookie httpOnly (ver SPEC.md sección 3, capa Frontend).
 */
@Component
public class JwtFiltroAutenticacion extends OncePerRequestFilter {

    private static final String PREFIJO_BEARER = "Bearer ";

    private final JwtServicio jwtServicio;
    private final UsuarioDetailsServicio usuarioDetailsServicio;

    public JwtFiltroAutenticacion(JwtServicio jwtServicio, UsuarioDetailsServicio usuarioDetailsServicio) {
        this.jwtServicio = jwtServicio;
        this.usuarioDetailsServicio = usuarioDetailsServicio;
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                     @NonNull HttpServletResponse response,
                                     @NonNull FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith(PREFIJO_BEARER)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            String token = header.substring(PREFIJO_BEARER.length());
            String email = jwtServicio.validarYExtraerEmail(token);

            if (email != null) {
                UserDetails usuario = usuarioDetailsServicio.loadUserByUsername(email);
                var autenticacion = new UsernamePasswordAuthenticationToken(
                        usuario, null, usuario.getAuthorities());
                autenticacion.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(autenticacion);
            }
        }

        filterChain.doFilter(request, response);
    }
}
