package com.proyecto.contenido.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.contenido.dto.AutocriticaClaude;
import com.proyecto.contenido.dto.BorradorClaude;
import com.proyecto.contenido.dto.GenerarContenidoSolicitud;
import com.proyecto.contenido.dto.PromptGeneradoClaude;
import com.proyecto.contenido.youtube.ExtractorYoutube;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import com.proyecto.contenido.repositorio.EjemploContenidoRepository;
import com.proyecto.contenido.repositorio.PosteoGeneradoRepository;
import com.proyecto.contenido.repositorio.ImagenEjemploContenidoRepository;
import com.proyecto.contenido.repositorio.ImagenEjemploPreferenciaRepository;
import com.proyecto.contenido.modelo.PosteoGenerado;
import com.proyecto.contenido.modelo.EjemploContenido;
import com.proyecto.contenido.excepcion.PosteoNoEncontradoExcepcion;
import com.proyecto.contenido.modelo.ImagenEjemploContenido;
import com.proyecto.contenido.modelo.ImagenEjemploPreferencia;
import com.proyecto.contenido.excepcion.ImagenEjemploNoEncontradaExcepcion;

/**
 * Cubre la lógica no trivial del generador: el loop de autocrítica se reintenta como máximo una
 * vez (SPEC.md sección 8.1 punto 3), un formato desconocido no gasta ninguna llamada a Claude,
 * marcar un posteo como "usado" alimenta la biblioteca de ejemplos (punto 4 de la misma sección)
 * y suma preferencia a las imágenes que participaron, y la preferencia por imagen es siempre
 * por-usuario (CAMBIOS.md, 21/08/2026).
 */
@ExtendWith(MockitoExtension.class)
class ContenidoServicioTest {

    @Mock
    private EjemploContenidoRepository ejemploRepositorio;

    @Mock
    private PosteoGeneradoRepository posteoRepositorio;

    @Mock
    private ImagenEjemploContenidoRepository imagenRepositorio;

    @Mock
    private ImagenEjemploPreferenciaRepository preferenciaRepositorio;

    @Mock
    private AlmacenImagenesEjemplo almacenImagenes;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    @Mock
    private ExtractorYoutube extractorYoutube;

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

        Mockito.verifyNoInteractions(anthropicCliente);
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

        var capturador = ArgumentCaptor.forClass(EjemploContenido.class);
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

        Mockito.verifyNoInteractions(ejemploRepositorio);
        Mockito.verifyNoInteractions(preferenciaRepositorio);
    }

    @Test
    void actualizarEstado_conIdInexistente_lanzaPosteoNoEncontrado() {
        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(posteoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.actualizarEstado(id, "usado"))
                .isInstanceOf(PosteoNoEncontradoExcepcion.class);
    }

    @Test
    void generar_conImagenesEnLaCarpetaCompartida_lasMandaAClaudeYLasAsociaAlPosteo() {
        ImagenEjemploContenido imagen = new ImagenEjemploContenido();
        imagen.setId(UUID.randomUUID());
        imagen.setFormato("texto_simple");
        imagen.setRutaArchivo("texto_simple/imagen.png");
        imagen.setMediaType("image/png");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(ejemploRepositorio.findByFormatoDisponiblesParaUsuario("texto_simple", USUARIO_ID)).thenReturn(List.of());
        when(almacenImagenes.listarArchivos("texto_simple"))
                .thenReturn(List.of(new AlmacenImagenesEjemplo.ArchivoEnDisco("texto_simple/imagen.png", "image/png")));
        when(imagenRepositorio.findByFormatoOrderByCreadoEnDesc("texto_simple")).thenReturn(List.of(imagen));
        when(almacenImagenes.leer("texto_simple/imagen.png")).thenReturn(new byte[] {1, 2, 3});
        when(anthropicCliente.generarJsonConImagenes(anyString(), anyString(), any(), eq(BorradorClaude.class)))
                .thenReturn(new BorradorClaude("Un posteo con hook, sin links, y una pregunta al final. ¿Vos qué pensás?", null));
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(AutocriticaClaude.class)))
                .thenReturn(new AutocriticaClaude(true, ""));
        var capturador = ArgumentCaptor.forClass(PosteoGenerado.class);
        when(posteoRepositorio.save(capturador.capture())).thenAnswer(inv -> inv.getArgument(0));

        servicio.generar(new GenerarContenidoSolicitud("liderazgo técnico", List.of("texto_simple")));

        verify(anthropicCliente, times(1)).generarJsonConImagenes(anyString(), anyString(), any(), eq(BorradorClaude.class));
        verify(anthropicCliente, never()).generarJson(anyString(), anyString(), eq(BorradorClaude.class));
        assertThat(capturador.getValue().getImagenesUsadas()).containsExactly(imagen);
        // el archivo ya está en disco, así que la sincronización no debería intentar borrar la fila
        verify(imagenRepositorio, never()).delete(any());
    }

    @Test
    void generar_conImagenEnBaseQueYaNoEstaEnDisco_laDaDeBajaYNoLaManda() {
        ImagenEjemploContenido imagenHuerfana = new ImagenEjemploContenido();
        imagenHuerfana.setId(UUID.randomUUID());
        imagenHuerfana.setFormato("texto_simple");
        imagenHuerfana.setRutaArchivo("texto_simple/borrada.png");
        imagenHuerfana.setMediaType("image/png");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(ejemploRepositorio.findByFormatoDisponiblesParaUsuario("texto_simple", USUARIO_ID)).thenReturn(List.of());
        when(almacenImagenes.listarArchivos("texto_simple")).thenReturn(List.of());
        // primera llamada (sincronización, ve el huérfano y lo borra) vs. segunda llamada (ya
        // sincronizado, una consulta real a la base ya no lo devolvería).
        when(imagenRepositorio.findByFormatoOrderByCreadoEnDesc("texto_simple"))
                .thenReturn(List.of(imagenHuerfana))
                .thenReturn(List.of());
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(BorradorClaude.class)))
                .thenReturn(new BorradorClaude("Un posteo con hook, sin links, y una pregunta al final. ¿Vos qué pensás?", null));
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(AutocriticaClaude.class)))
                .thenReturn(new AutocriticaClaude(true, ""));
        when(posteoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        servicio.generar(new GenerarContenidoSolicitud("liderazgo técnico", List.of("texto_simple")));

        verify(imagenRepositorio).delete(imagenHuerfana);
        verify(anthropicCliente, never()).generarJsonConImagenes(anyString(), anyString(), any(), eq(BorradorClaude.class));
    }

    @Test
    void actualizarEstado_marcandoComoUsado_sumaPreferenciaAImagenesQueParticiparon() {
        ImagenEjemploContenido imagen = new ImagenEjemploContenido();
        imagen.setId(UUID.randomUUID());

        PosteoGenerado posteo = new PosteoGenerado();
        posteo.setUsuarioId(USUARIO_ID);
        posteo.setFormato("texto_simple");
        posteo.setTema("tema");
        posteo.setContenidoGenerado("contenido");
        posteo.setFormatosSolicitados(List.of("texto_simple"));
        posteo.setImagenesUsadas(List.of(imagen));

        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(posteoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(posteo));
        when(posteoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(preferenciaRepositorio.findByUsuarioIdAndImagenEjemploId(USUARIO_ID, imagen.getId())).thenReturn(Optional.empty());

        servicio.actualizarEstado(id, "usado");

        var capturador = ArgumentCaptor.forClass(ImagenEjemploPreferencia.class);
        verify(preferenciaRepositorio).save(capturador.capture());
        assertThat(capturador.getValue().getUsuarioId()).isEqualTo(USUARIO_ID);
        assertThat(capturador.getValue().getImagenEjemploId()).isEqualTo(imagen.getId());
        assertThat(capturador.getValue().getContador()).isEqualTo(1);
    }

    @Test
    void marcarMeGusta_conPreferenciaExistente_incrementaElContador() {
        UUID imagenId = UUID.randomUUID();
        ImagenEjemploContenido imagen = new ImagenEjemploContenido();
        imagen.setId(imagenId);
        imagen.setFormato("meme");
        imagen.setRutaArchivo("meme/a.png");
        imagen.setMediaType("image/png");

        ImagenEjemploPreferencia existente = new ImagenEjemploPreferencia();
        existente.setUsuarioId(USUARIO_ID);
        existente.setImagenEjemploId(imagenId);
        existente.setContador(2);

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(imagenRepositorio.findById(imagenId)).thenReturn(Optional.of(imagen));
        when(preferenciaRepositorio.findByUsuarioIdAndImagenEjemploId(USUARIO_ID, imagenId))
                .thenReturn(Optional.of(existente));
        when(preferenciaRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resultado = servicio.marcarMeGusta(imagenId);

        assertThat(existente.getContador()).isEqualTo(3);
        assertThat(resultado.meGusta()).isTrue();
        assertThat(resultado.contador()).isEqualTo(3);
    }

    @Test
    void quitarMeGusta_borraLaPreferenciaYDevuelveContadorEnCero() {
        UUID imagenId = UUID.randomUUID();
        ImagenEjemploContenido imagen = new ImagenEjemploContenido();
        imagen.setId(imagenId);
        imagen.setFormato("meme");
        imagen.setRutaArchivo("meme/a.png");
        imagen.setMediaType("image/png");

        ImagenEjemploPreferencia existente = new ImagenEjemploPreferencia();
        existente.setUsuarioId(USUARIO_ID);
        existente.setImagenEjemploId(imagenId);
        existente.setContador(1);

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(imagenRepositorio.findById(imagenId)).thenReturn(Optional.of(imagen));
        when(preferenciaRepositorio.findByUsuarioIdAndImagenEjemploId(USUARIO_ID, imagenId)).thenReturn(Optional.of(existente));

        var resultado = servicio.quitarMeGusta(imagenId);

        verify(preferenciaRepositorio).delete(existente);
        assertThat(resultado.meGusta()).isFalse();
        assertThat(resultado.contador()).isEqualTo(0);
    }

    @Test
    void marcarMeGusta_conImagenInexistente_lanzaImagenEjemploNoEncontrada() {
        UUID imagenId = UUID.randomUUID();
        when(imagenRepositorio.findById(imagenId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.marcarMeGusta(imagenId))
                .isInstanceOf(ImagenEjemploNoEncontradaExcepcion.class);
    }

    @Test
    void generarPromptDesdeYoutube_conTranscripcionDisponible_usaTranscripcionYFuenteEsTranscripcion() {
        when(extractorYoutube.extraerIdVideo("https://youtu.be/abc12345678")).thenReturn("abc12345678");
        when(extractorYoutube.obtenerContenido("abc12345678")).thenReturn(
                new ExtractorYoutube.ContenidoVideo("Título del video", "Descripción", "transcripción completa del video"));
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(PromptGeneradoClaude.class)))
                .thenReturn(new PromptGeneradoClaude("Prompt sugerido sobre el tema del video."));

        var resultado = servicio.generarPromptDesdeYoutube("https://youtu.be/abc12345678");

        assertThat(resultado.fuente()).isEqualTo("transcripcion");
        assertThat(resultado.tituloVideo()).isEqualTo("Título del video");
        assertThat(resultado.prompt()).isEqualTo("Prompt sugerido sobre el tema del video.");
    }

    @Test
    void generarPromptDesdeYoutube_sinTranscripcionDisponible_caeAMetadataYFuenteEsMetadata() {
        when(extractorYoutube.extraerIdVideo("https://youtu.be/abc12345678")).thenReturn("abc12345678");
        when(extractorYoutube.obtenerContenido("abc12345678")).thenReturn(
                new ExtractorYoutube.ContenidoVideo("Título del video", "Descripción", null));
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(PromptGeneradoClaude.class)))
                .thenReturn(new PromptGeneradoClaude("Prompt sugerido más débil."));

        var resultado = servicio.generarPromptDesdeYoutube("https://youtu.be/abc12345678");

        assertThat(resultado.fuente()).isEqualTo("metadata");
    }
}
