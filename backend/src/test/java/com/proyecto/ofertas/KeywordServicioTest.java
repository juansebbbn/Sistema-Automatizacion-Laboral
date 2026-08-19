package com.proyecto.ofertas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.claude.AnthropicCliente;
import com.proyecto.onboarding.PerfilMarcaPersonalServicio;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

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
}
