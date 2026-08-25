package com.proyecto.ofertas.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.proyecto.ofertas.repositorio.KeywordBusquedaRepository;
import com.proyecto.ofertas.repositorio.KeywordRendimientoRepository;
import com.proyecto.ofertas.modelo.KeywordBusqueda;
import com.proyecto.ofertas.modelo.KeywordRendimiento;
import com.proyecto.ofertas.excepcion.KeywordNoEncontradaExcepcion;

/** Cubre la lógica de desactivación por bajo rendimiento (documentacion/SPEC.md sección 9.2), sin llamar nunca a Claude para esto. */
@ExtendWith(MockitoExtension.class)
class KeywordServicioTest {

    @Mock
    private KeywordBusquedaRepository keywordRepositorio;

    @Mock
    private KeywordRendimientoRepository rendimientoRepositorio;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private KeywordServicio servicio;

    private static final UUID USUARIO_ID = UUID.randomUUID();

    private static KeywordBusqueda keyword(String texto) {
        KeywordBusqueda k = new KeywordBusqueda();
        k.setId(UUID.randomUUID());
        k.setKeyword(texto);
        k.setActiva(true);
        return k;
    }

    private static KeywordRendimiento rendimiento(int relevantes) {
        KeywordRendimiento r = new KeywordRendimiento();
        r.setCantidadRelevantes(relevantes);
        return r;
    }

    @Test
    void desactivar_conTresBusquedasSinNingunResultadoRelevante_laDesactiva() {
        KeywordBusqueda k = keyword("cobol legacy");
        when(keywordRepositorio.findAllByUsuarioIdAndActivaTrue(USUARIO_ID)).thenReturn(List.of(k));
        when(rendimientoRepositorio.findAllByKeywordId(k.getId()))
                .thenReturn(List.of(rendimiento(0), rendimiento(0), rendimiento(0)));

        servicio.desactivarKeywordsDeBajoRendimiento(USUARIO_ID);

        assertThat(k.isActiva()).isFalse();
        verify(keywordRepositorio).save(k);
    }

    @Test
    void desactivar_conAlgunResultadoRelevante_laDejaActiva() {
        KeywordBusqueda k = keyword("backend engineer");
        when(keywordRepositorio.findAllByUsuarioIdAndActivaTrue(USUARIO_ID)).thenReturn(List.of(k));
        when(rendimientoRepositorio.findAllByKeywordId(k.getId()))
                .thenReturn(List.of(rendimiento(0), rendimiento(2), rendimiento(0)));

        servicio.desactivarKeywordsDeBajoRendimiento(USUARIO_ID);

        assertThat(k.isActiva()).isTrue();
        verify(keywordRepositorio, never()).save(any());
    }

    @Test
    void desactivar_conMenosDeTresBusquedas_todaviaNoLaEvalua() {
        KeywordBusqueda k = keyword("keyword nueva");
        when(keywordRepositorio.findAllByUsuarioIdAndActivaTrue(USUARIO_ID)).thenReturn(List.of(k));
        when(rendimientoRepositorio.findAllByKeywordId(k.getId())).thenReturn(List.of(rendimiento(0)));

        servicio.desactivarKeywordsDeBajoRendimiento(USUARIO_ID);

        assertThat(k.isActiva()).isTrue();
    }

    @Test
    void evaluarPeriodicamente_soloCorreCadaVeinteBusquedas() {
        when(rendimientoRepositorio.countByKeyword_UsuarioId(USUARIO_ID)).thenReturn(19L);

        servicio.evaluarPeriodicamenteSiCorresponde(USUARIO_ID);

        verify(keywordRepositorio, never()).findAllByUsuarioIdAndActivaTrue(any());
    }

    @Test
    void obtenerKeywordsQueRindieronBien_devuelveSoloLasQueTuvieronAlgunRelevante() {
        KeywordBusqueda buena = keyword("java backend");
        KeywordBusqueda mala = keyword("cobol legacy");
        when(keywordRepositorio.findAllByUsuarioIdAndActivaTrue(USUARIO_ID)).thenReturn(List.of(buena, mala));
        when(rendimientoRepositorio.findAllByKeywordId(buena.getId())).thenReturn(List.of(rendimiento(3)));
        when(rendimientoRepositorio.findAllByKeywordId(mala.getId())).thenReturn(List.of(rendimiento(0)));

        var resultado = servicio.obtenerKeywordsQueRindieronBien(USUARIO_ID);

        assertThat(resultado).containsExactly("java backend");
    }

    @Test
    void agregarManual_creaLaKeywordConOrigenManualYActiva() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(keywordRepositorio.findAllByUsuarioId(USUARIO_ID)).thenReturn(List.of());

        servicio.agregarManual("machine learning engineer");

        var capturador = ArgumentCaptor.forClass(KeywordBusqueda.class);
        verify(keywordRepositorio).save(capturador.capture());
        assertThat(capturador.getValue().getOrigen()).isEqualTo("manual");
        assertThat(capturador.getValue().getKeyword()).isEqualTo("machine learning engineer");
        assertThat(capturador.getValue().isActiva()).isTrue();
        assertThat(capturador.getValue().getUsuarioId()).isEqualTo(USUARIO_ID);
    }

    @Test
    void eliminar_conKeywordManualPropia_laBorra() {
        KeywordBusqueda manual = keyword("keyword manual");
        manual.setOrigen("manual");
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(keywordRepositorio.findByIdAndUsuarioId(manual.getId(), USUARIO_ID)).thenReturn(Optional.of(manual));

        servicio.eliminar(manual.getId());

        verify(keywordRepositorio).delete(manual);
    }

    @Test
    void eliminar_conKeywordGeneradaPorIa_lanzaIllegalArgumentException() {
        KeywordBusqueda deIa = keyword("keyword de ia");
        deIa.setOrigen("rol_buscado");
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(keywordRepositorio.findByIdAndUsuarioId(deIa.getId(), USUARIO_ID)).thenReturn(Optional.of(deIa));

        assertThatThrownBy(() -> servicio.eliminar(deIa.getId()))
                .isInstanceOf(IllegalArgumentException.class);

        verify(keywordRepositorio, never()).delete(any());
    }

    @Test
    void eliminar_conIdInexistente_lanzaKeywordNoEncontrada() {
        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(keywordRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.eliminar(id))
                .isInstanceOf(KeywordNoEncontradaExcepcion.class);
    }
}
