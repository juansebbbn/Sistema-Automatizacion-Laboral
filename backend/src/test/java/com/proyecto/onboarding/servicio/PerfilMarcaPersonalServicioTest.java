package com.proyecto.onboarding.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.onboarding.dto.Bloque1Request;
import com.proyecto.onboarding.dto.Bloque2Request;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.proyecto.onboarding.repositorio.PerfilMarcaPersonalRepository;
import com.proyecto.onboarding.modelo.PerfilMarcaPersonal;
import com.proyecto.onboarding.excepcion.PerfilInexistenteExcepcion;

/**
 * Cubre la lógica de negocio no trivial del servicio: bloques_completados nunca retrocede, y los
 * bloques 2-5 no pueden crear el perfil por su cuenta (SPEC.md sección 6.4).
 */
@ExtendWith(MockitoExtension.class)
class PerfilMarcaPersonalServicioTest {

    @Mock
    private PerfilMarcaPersonalRepository repositorio;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private PerfilMarcaPersonalServicio servicio;

    private static final UUID USUARIO_ID = UUID.randomUUID();

    @Test
    void guardarBloque1_sinPerfilPrevio_creaUnoNuevoConProgresoEnUno() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(repositorio.findByUsuarioId(USUARIO_ID)).thenReturn(Optional.empty());
        when(repositorio.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        var respuesta = servicio.guardarBloque1(
                new Bloque1Request("Buscar empleo activamente", "Backend Engineer",
                        List.of("Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam")));

        assertThat(respuesta.bloquesCompletados()).isEqualTo(1);
        assertThat(respuesta.objetivoPrincipal()).isEqualTo("Buscar empleo activamente");
    }

    @Test
    void guardarBloque2_despuesDeCompletarLosCincoBloques_noHaceRetrocederElProgreso() {
        PerfilMarcaPersonal perfilExistente = new PerfilMarcaPersonal();
        perfilExistente.setObjetivoPrincipal("Buscar empleo activamente");
        perfilExistente.setBloquesCompletados(5);

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(repositorio.findByUsuarioId(USUARIO_ID)).thenReturn(Optional.of(perfilExistente));
        when(repositorio.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        var respuesta = servicio.guardarBloque2(
                new Bloque2Request("Ingeniero backend con foco en escalabilidad",
                        List.of("Java", "Arquitectura"), "tecnico", "Migré un monolito a microservicios", null));

        assertThat(respuesta.bloquesCompletados())
                .as("editar un bloque anterior no debe bajar el progreso ya alcanzado")
                .isEqualTo(5);
    }

    @Test
    void guardarBloque2_sinHaberCompletadoElBloque1_lanzaExcepcion() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(repositorio.findByUsuarioId(USUARIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.guardarBloque2(
                new Bloque2Request(null, null, null, null, null)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("bloque 1");
    }

    @Test
    void obtener_sinPerfilCreado_lanzaPerfilInexistente() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(repositorio.findByUsuarioId(USUARIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.obtener())
                .isInstanceOf(PerfilInexistenteExcepcion.class);
    }
}
