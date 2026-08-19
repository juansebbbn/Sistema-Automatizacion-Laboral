package com.proyecto.ofertas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.proyecto.auth.ContextoUsuarioActual;
import com.proyecto.networking.ContactoNetworkingRepository;
import com.proyecto.ofertas.dto.ActualizarCandidaturaSolicitud;
import com.proyecto.ofertas.dto.EventoCandidaturaSolicitud;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CandidaturaServicioTest {

    @Mock
    private CandidaturaRepository candidaturaRepositorio;

    @Mock
    private CandidaturaEventoRepository eventoRepositorio;

    @Mock
    private ContactoNetworkingRepository contactoRepositorio;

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
                "postulado", null, null, null, null, null, null, null, null));

        assertThat(respuesta.estado()).isEqualTo("postulado");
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
}
