package com.proyecto.auth.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import com.proyecto.auth.repositorio.UsuarioRepository;
import com.proyecto.auth.modelo.Usuario;

/** Es el único punto donde el resto de los módulos resuelve "de quién son estos datos" — cubre sus dos caminos de error. */
@ExtendWith(MockitoExtension.class)
class ContextoUsuarioActualTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private ContextoUsuarioActual contexto;

    @AfterEach
    void limpiarContexto() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void usuarioId_conAutenticacionValida_resuelveElIdPorEmail() {
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario("persona@ejemplo.com", "hash");
        setId(usuario, id);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("persona@ejemplo.com", null, java.util.List.of()));
        when(usuarioRepository.findByEmail("persona@ejemplo.com")).thenReturn(Optional.of(usuario));

        assertThat(contexto.usuarioId()).isEqualTo(id);
    }

    @Test
    void usuarioId_sinAutenticacionEnElContexto_lanzaExcepcion() {
        assertThatThrownBy(() -> contexto.usuarioId()).isInstanceOf(IllegalStateException.class);
    }

    private static void setId(Usuario usuario, UUID id) {
        try {
            var campo = Usuario.class.getDeclaredField("id");
            campo.setAccessible(true);
            campo.set(usuario, id);
        } catch (ReflectiveOperationException excepcion) {
            throw new RuntimeException(excepcion);
        }
    }
}
