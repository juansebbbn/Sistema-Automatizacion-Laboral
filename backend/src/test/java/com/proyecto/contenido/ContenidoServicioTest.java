package com.proyecto.contenido;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auth.ContextoUsuarioActual;
import com.proyecto.claude.AnthropicCliente;
import com.proyecto.contenido.dto.AutocriticaClaude;
import com.proyecto.contenido.dto.BorradorClaude;
import com.proyecto.contenido.dto.GenerarContenidoSolicitud;
import com.proyecto.onboarding.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * Cubre la lógica no trivial del generador: el loop de autocrítica se reintenta como máximo una
 * vez (SPEC.md sección 8.1 punto 3), un formato desconocido no gasta ninguna llamada a Claude, y
 * marcar un posteo como "usado" alimenta la biblioteca de ejemplos (punto 4 de la misma sección).
 */
@ExtendWith(MockitoExtension.class)
class ContenidoServicioTest {

    @Mock
    private EjemploContenidoRepository ejemploRepositorio;

    @Mock
    private PosteoGeneradoRepository posteoRepositorio;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private ContenidoServicio servicio;

    private static final UUID USUARIO_ID = UUID.randomUUID();

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                "Ingeniero backend", List.of("Java"), "tecnico", null, "no hablar de política",
                null, null, null, null, null, null, null, null, null, null, null, 1, OffsetDateTime.now());
    }

    @Test
    void generar_conAutocriticaAprobadaEnPrimerIntento_noRegenera() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(ejemploRepositorio.findByFormatoDisponiblesParaUsuario("texto_simple", USUARIO_ID)).thenReturn(List.of());
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(BorradorClaude.class)))
                .thenReturn(new BorradorClaude("Un posteo con hook, sin links, y una pregunta al final. ¿Vos qué pensás?", null));
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(AutocriticaClaude.class)))
                .thenReturn(new AutocriticaClaude(true, ""));
        when(posteoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resultado = servicio.generar(new GenerarContenidoSolicitud("liderazgo técnico", List.of("texto_simple")));

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).pasoAutocritica()).isTrue();
        verify(anthropicCliente, times(1)).generarJson(anyString(), anyString(), eq(BorradorClaude.class));
    }

    @Test
    void generar_conAutocriticaRechazada_regeneraUnaSolaVez() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(ejemploRepositorio.findByFormatoDisponiblesParaUsuario("texto_simple", USUARIO_ID)).thenReturn(List.of());
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(BorradorClaude.class)))
                .thenReturn(new BorradorClaude("Primera versión, sin pregunta de cierre.", null))
                .thenReturn(new BorradorClaude("Segunda versión, ya con pregunta. ¿Les pasó algo similar?", null));
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(AutocriticaClaude.class)))
                .thenReturn(new AutocriticaClaude(false, "Falta cerrar con una pregunta."));
        when(posteoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resultado = servicio.generar(new GenerarContenidoSolicitud("liderazgo técnico", List.of("texto_simple")));

        assertThat(resultado.get(0).pasoAutocritica()).isFalse();
        assertThat(resultado.get(0).contenidoGenerado()).contains("Segunda versión");
        verify(anthropicCliente, times(2)).generarJson(anyString(), anyString(), eq(BorradorClaude.class));
        verify(anthropicCliente, times(1)).generarJson(anyString(), anyString(), eq(AutocriticaClaude.class));
    }

    @Test
    void generar_conFormatoDesconocido_noLlamaAClaude() {
        assertThatThrownBy(() -> servicio.generar(new GenerarContenidoSolicitud("tema", List.of("formato_inventado"))))
                .isInstanceOf(IllegalArgumentException.class);

        org.mockito.Mockito.verifyNoInteractions(anthropicCliente);
        verify(perfilServicio, never()).obtener();
    }

    @Test
    void actualizarEstado_marcandoComoUsado_creaUnEjemploAprobadoPorElUsuario() {
        PosteoGenerado posteo = new PosteoGenerado();
        posteo.setUsuarioId(USUARIO_ID);
        posteo.setTema("liderazgo técnico");
        posteo.setFormato("texto_simple");
        posteo.setContenidoGenerado("contenido final");
        posteo.setFormatosSolicitados(List.of("texto_simple"));

        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(posteoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(posteo));
        when(posteoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        servicio.actualizarEstado(id, "usado");

        var capturador = org.mockito.ArgumentCaptor.forClass(EjemploContenido.class);
        verify(ejemploRepositorio).save(capturador.capture());
        assertThat(capturador.getValue().getOrigen()).isEqualTo("aprobado_por_usuario");
        assertThat(capturador.getValue().getFormato()).isEqualTo("texto_simple");
        assertThat(capturador.getValue().getContenido()).isEqualTo("contenido final");
    }

    @Test
    void actualizarEstado_marcandoComoDescartado_noTocaLaBibliotecaDeEjemplos() {
        PosteoGenerado posteo = new PosteoGenerado();
        posteo.setUsuarioId(USUARIO_ID);
        posteo.setFormato("texto_simple");
        posteo.setTema("tema");
        posteo.setContenidoGenerado("contenido");
        posteo.setFormatosSolicitados(List.of("texto_simple"));

        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(posteoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(posteo));
        when(posteoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        servicio.actualizarEstado(id, "descartado");

        org.mockito.Mockito.verifyNoInteractions(ejemploRepositorio);
    }

    @Test
    void actualizarEstado_conIdInexistente_lanzaPosteoNoEncontrado() {
        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(posteoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.actualizarEstado(id, "usado"))
                .isInstanceOf(PosteoNoEncontradoExcepcion.class);
    }
}
