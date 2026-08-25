package com.proyecto.trackers.candidaturas.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.trackers.candidaturas.dto.ActualizarCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.EventoCandidaturaSolicitud;
import com.proyecto.trackers.contactos.repositorio.ContactoRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.proyecto.trackers.candidaturas.repositorio.CandidaturaRepository;
import com.proyecto.trackers.candidaturas.repositorio.EventoCandidaturaRepository;
import com.proyecto.trackers.candidaturas.modelo.Candidatura;
import com.proyecto.trackers.candidaturas.excepcion.CandidaturaNoEncontradaExcepcion;

@ExtendWith(MockitoExtension.class)
class CandidaturaServicioTest {

    @Mock
    private CandidaturaRepository candidaturaRepositorio;

    @Mock
    private EventoCandidaturaRepository eventoRepositorio;

    @Mock
    private ContactoRepository contactoRepositorio;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private CandidaturaServicio servicio;

    private static final UUID USUARIO_ID = UUID.randomUUID();

    @Test
    void actualizar_conCamposNulos_dejaElRestoSinTocar() {
        UUID id = UUID.randomUUID();
        Candidatura candidatura = new Candidatura();
        candidatura.setEmpresa("Mercado Libre");
        candidatura.setPuesto("Backend Engineer");
        candidatura.setNotas("nota original");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(candidaturaRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(candidatura));
        when(candidaturaRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var respuesta = servicio.actualizar(id, new ActualizarCandidaturaSolicitud(
                null, null, null, "primera_entrevista", null, null, null, null, null, null, null,
                null, null, null, null));

        assertThat(respuesta.etapa()).isEqualTo("primera_entrevista");
        assertThat(respuesta.empresa()).isEqualTo("Mercado Libre");
        assertThat(respuesta.notas()).isEqualTo("nota original");
    }

    @Test
    void agregarEvento_conCandidaturaInexistente_lanzaExcepcion() {
        UUID id = UUID.randomUUID();
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(candidaturaRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.agregarEvento(id, new EventoCandidaturaSolicitud("nota_manual", null, "test")))
                .isInstanceOf(CandidaturaNoEncontradaExcepcion.class);
    }

    @Test
    void resumen_cuentaActivasYCalculaLaTasaDeAvance() {
        Candidatura aplicada = new Candidatura();
        aplicada.setEtapa("aplicado");
        Candidatura enEntrevista = new Candidatura();
        enEntrevista.setEtapa("tecnica");
        Candidatura rechazada = new Candidatura();
        rechazada.setEtapa("rechazo");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(candidaturaRepositorio.findAllByUsuarioIdOrderByActualizadoEnDesc(USUARIO_ID))
                .thenReturn(List.of(aplicada, enEntrevista, rechazada));

        var resumen = servicio.resumen();

        assertThat(resumen.total()).isEqualTo(3);
        assertThat(resumen.activas()).isEqualTo(2); // rechazo es una etapa cerrada
        assertThat(resumen.tasaAvancePorcentaje()).isEqualTo(66.7); // 2 de 3 avanzaron más allá de "aplicado"
    }

    @Test
    void resumen_sinCandidaturas_noRompe() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(candidaturaRepositorio.findAllByUsuarioIdOrderByActualizadoEnDesc(USUARIO_ID)).thenReturn(List.of());

        var resumen = servicio.resumen();

        assertThat(resumen.total()).isZero();
        assertThat(resumen.tasaAvancePorcentaje()).isZero();
    }
}
