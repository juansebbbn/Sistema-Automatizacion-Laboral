package com.proyecto.networking;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auth.ContextoUsuarioActual;
import com.proyecto.claude.AnthropicCliente;
import com.proyecto.networking.dto.ActualizarContactoSolicitud;
import com.proyecto.networking.dto.InteraccionSolicitud;
import com.proyecto.onboarding.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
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
 * Cubre la lógica de negocio del tracker de networking: el upsert del CSV nunca pisa los campos
 * que el usuario gestiona a mano (SPEC.md sección 10.1), y el score se recalcula cuando cambian
 * las señales que lo componen (nueva interacción, cambio de tipo de contacto).
 */
@ExtendWith(MockitoExtension.class)
class NetworkingServicioTest {

    @Mock
    private ContactoNetworkingRepository contactoRepositorio;

    @Mock
    private InteraccionNetworkingRepository interaccionRepositorio;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private NetworkingServicio servicio;

    private static final UUID USUARIO_ID = UUID.randomUUID();

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Mercado Libre"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 0,
                OffsetDateTime.now());
    }

    private static java.io.InputStream csvConUnaFila(String url) {
        String csv = """
                First Name,Last Name,URL,Email Address,Company,Position,Connected On
                Ada,Lovelace,%s,,Mercado Libre,Backend Engineer,15 Jan 2023
                """.formatted(url);
        return new ByteArrayInputStream(csv.getBytes(StandardCharsets.UTF_8));
    }

    @Test
    void importarCsv_conContactoNuevo_loCreaYCalculaElScore() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.of(perfilDePrueba()));
        when(contactoRepositorio.findByUsuarioIdAndUrlLinkedin(USUARIO_ID, "https://linkedin.com/in/ada")).thenReturn(Optional.empty());
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resumen = servicio.importarCsv(csvConUnaFila("https://linkedin.com/in/ada"));

        assertThat(resumen.contactosNuevos()).isEqualTo(1);
        assertThat(resumen.contactosActualizados()).isZero();

        var capturador = org.mockito.ArgumentCaptor.forClass(ContactoNetworking.class);
        verify(contactoRepositorio).save(capturador.capture());
        // 40 (empresa coincide con industriasInteres) + 30 (posición coincide con rolBuscado)
        assertThat(capturador.getValue().getScoreAlineacion()).isEqualTo(70);
        assertThat(capturador.getValue().getNivelPrioridad()).isEqualTo("alta");
    }

    @Test
    void importarCsv_conContactoExistente_noPisaNotasNiNivelPrioridadYaSeteados() {
        ContactoNetworking existente = new ContactoNetworking();
        existente.setNombre("Ada Vieja");
        existente.setUrlLinkedin("https://linkedin.com/in/ada");
        existente.setNotas("Ya hablamos por privado el mes pasado");
        existente.setNivelPrioridad("alta");
        existente.setPrimeraConexion(LocalDate.of(2020, 1, 1));

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.of(perfilDePrueba()));
        when(contactoRepositorio.findByUsuarioIdAndUrlLinkedin(USUARIO_ID, "https://linkedin.com/in/ada")).thenReturn(Optional.of(existente));
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(interaccionRepositorio.findAllByContactoIdOrderByFechaDesc(any())).thenReturn(List.of());

        servicio.importarCsv(csvConUnaFila("https://linkedin.com/in/ada"));

        assertThat(existente.getNombre()).isEqualTo("Ada"); // sí se actualiza desde el CSV
        assertThat(existente.getNotas()).isEqualTo("Ya hablamos por privado el mes pasado"); // no se toca
        assertThat(existente.getNivelPrioridad()).isEqualTo("alta"); // no se toca
        assertThat(existente.getPrimeraConexion()).isEqualTo(LocalDate.of(2020, 1, 1)); // no se pisa una fecha ya cargada
    }

    @Test
    void actualizar_conCamposNulosEnElBody_dejaElRestoSinTocar() {
        UUID id = UUID.randomUUID();
        ContactoNetworking contacto = new ContactoNetworking();
        contacto.setNombre("Grace");
        contacto.setNotas("nota original");
        contacto.setEstadoRelacion("nueva");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(contactoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(contacto));
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.empty());

        var respuesta = servicio.actualizar(id, new ActualizarContactoSolicitud(
                "alta", null, null, null, null, null, null, null, null));

        assertThat(respuesta.nivelPrioridad()).isEqualTo("alta");
        assertThat(respuesta.notas()).isEqualTo("nota original"); // no vino en el body, no se toca
        assertThat(respuesta.estadoRelacion()).isEqualTo("nueva");
    }

    @Test
    void agregarInteraccion_actualizaUltimaInteraccionYRecalculaElScore() {
        UUID id = UUID.randomUUID();
        ContactoNetworking contacto = new ContactoNetworking();
        contacto.setId(id);
        contacto.setNombre("Linus");
        contacto.setEmpresaActual("Mercado Libre");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(contactoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(contacto));
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(interaccionRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.of(perfilDePrueba()));
        when(interaccionRepositorio.findAllByContactoIdOrderByFechaDesc(id))
                .thenReturn(List.of(new InteraccionNetworking()));

        LocalDate fecha = LocalDate.of(2026, 3, 1);
        servicio.agregarInteraccion(id, new InteraccionSolicitud("mensaje", fecha, "le escribí por LinkedIn"));

        assertThat(contacto.getUltimaInteraccion()).isEqualTo(fecha);
        assertThat(contacto.getScoreAlineacion()).isEqualTo(50); // 40 empresa + 10 interacción previa
    }
}
