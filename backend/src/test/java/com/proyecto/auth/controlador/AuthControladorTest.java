package com.proyecto.auth.controlador;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auth.dto.RegistroRequest;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.proyecto.auth.servicio.JwtServicio;
import com.proyecto.auth.repositorio.UsuarioRepository;
import com.proyecto.auth.modelo.Usuario;
import com.proyecto.auth.excepcion.EmailYaRegistradoExcepcion;

/**
 * Cubre la única lógica de negocio no trivial del registro (CAMBIOS.md, 19/08/2026): rechazar un
 * email ya usado, y que uno nuevo quede logueado directo (mismo JWT que /login) sin un paso extra.
 */
@ExtendWith(MockitoExtension.class)
class AuthControladorTest {

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtServicio jwtServicio;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthControlador controlador;

    @Test
    void registro_conEmailNuevo_creaElUsuarioYDevuelveJwtDeAutoLogin() {
        when(usuarioRepository.findByEmail("nueva@ejemplo.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("contraseñaSegura")).thenReturn("hash-simulado");
        when(jwtServicio.generarToken("nueva@ejemplo.com")).thenReturn("jwt-simulado");

        var respuesta = controlador.registro(new RegistroRequest("nueva@ejemplo.com", "contraseñaSegura"));

        assertThat(respuesta.getStatusCode().is2xxSuccessful()).isTrue();
        assertThat(respuesta.getBody().token()).isEqualTo("jwt-simulado");
        verify(usuarioRepository).save(any());
    }

    @Test
    void registro_conEmailYaRegistrado_lanzaExcepcionYNoCreaUsuarioNuevo() {
        when(usuarioRepository.findByEmail("ya@ejemplo.com"))
                .thenReturn(Optional.of(new Usuario("ya@ejemplo.com", "hash-existente")));

        assertThatThrownBy(() -> controlador.registro(new RegistroRequest("ya@ejemplo.com", "otraContraseña")))
                .isInstanceOf(EmailYaRegistradoExcepcion.class);

        org.mockito.Mockito.verify(usuarioRepository, org.mockito.Mockito.never()).save(any());
        org.mockito.Mockito.verifyNoInteractions(jwtServicio);
    }
}
