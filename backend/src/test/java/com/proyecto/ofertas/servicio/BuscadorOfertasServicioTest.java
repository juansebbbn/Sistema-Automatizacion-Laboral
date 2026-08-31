package com.proyecto.ofertas.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.ofertas.fuentes.FuenteOfertas;
import com.proyecto.ofertas.fuentes.OfertaExterna;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import reactor.core.publisher.Mono;
import com.proyecto.ofertas.repositorio.OfertaCacheRepository;
import com.proyecto.ofertas.repositorio.KeywordBusquedaRepository;
import com.proyecto.ofertas.repositorio.KeywordRendimientoRepository;
import com.proyecto.ofertas.modelo.KeywordBusqueda;
import com.proyecto.ofertas.modelo.OfertaCache;

/**
 * Cubre el tope duro de resultados por búsqueda (CAMBIOS.md, 21/08/2026) — antes de este cambio
 * no había ningún test de esta clase, así que estos también fijan el comportamiento base (sin
 * keywords activas no se consulta ninguna fuente).
 */
@ExtendWith(MockitoExtension.class)
class BuscadorOfertasServicioTest {

    @Mock
    private OfertaCacheRepository ofertaCacheRepositorio;

    @Mock
    private KeywordBusquedaRepository keywordRepositorio;

    @Mock
    private KeywordRendimientoRepository rendimientoRepositorio;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private KeywordServicio keywordServicio;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @Mock
    private FuenteOfertas fuentePrimaria;

    private static final UUID USUARIO_ID = UUID.randomUUID();

    private BuscadorOfertasServicio crearServicio(List<FuenteOfertas> fuentes) {
        return new BuscadorOfertasServicio(ofertaCacheRepositorio, keywordRepositorio, rendimientoRepositorio,
                perfilServicio, keywordServicio, contextoUsuarioActual, fuentes);
    }

    private static KeywordBusqueda keywordActiva(String texto) {
        KeywordBusqueda k = new KeywordBusqueda();
        k.setId(UUID.randomUUID());
        k.setKeyword(texto);
        k.setActiva(true);
        return k;
    }

    private static OfertaExterna oferta(String idExterno) {
        return new OfertaExterna(idExterno, "Empresa " + idExterno, "Puesto", "descripción",
                "https://ejemplo.com/" + idExterno, "AR", "latam", "remoto", null, null, "arbeitnow", "arbeitnow");
    }

    @Test
    void buscar_sinKeywordsActivas_noConsultaNingunaFuenteYDevuelveVacio() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(keywordRepositorio.findAllByUsuarioIdAndActivaTrue(USUARIO_ID)).thenReturn(List.of());

        var servicio = crearServicio(List.of(fuentePrimaria));
        var resultado = servicio.buscar(null, null, null);

        assertThat(resultado).isEmpty();
        verifyNoInteractions(fuentePrimaria);
    }

    @Test
    @SuppressWarnings("unchecked")
    void buscar_conMasDeCuarentaOfertasCombinadas_capaAlTopeAntesDeCachear() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(keywordRepositorio.findAllByUsuarioIdAndActivaTrue(USUARIO_ID)).thenReturn(List.of(keywordActiva("backend")));
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.empty());
        when(ofertaCacheRepositorio.findAllByHashBusquedaAndFechaCacheadoAfter(anyString(), any())).thenReturn(List.of());

        List<OfertaExterna> cincuenta = IntStream.range(0, 50).mapToObj(i -> oferta("id" + i)).toList();
        when(fuentePrimaria.fuenteInterna()).thenReturn("arbeitnow");
        when(fuentePrimaria.estaDisponible()).thenReturn(true);
        when(fuentePrimaria.buscar(any(), any(), any())).thenReturn(Mono.just(cincuenta));
        when(ofertaCacheRepositorio.saveAll(anyList())).thenAnswer(inv -> {
            List<OfertaCache> guardadas = inv.getArgument(0);
            guardadas.forEach(o -> o.setId(UUID.randomUUID()));
            return guardadas;
        });

        var servicio = crearServicio(List.of(fuentePrimaria));
        var resultado = servicio.buscar(null, null, null);

        assertThat(resultado).hasSize(40);

        var capturador = ArgumentCaptor.forClass(List.class);
        verify(ofertaCacheRepositorio).saveAll(capturador.capture());
        assertThat((List<OfertaCache>) capturador.getValue()).hasSize(40);
    }
}
