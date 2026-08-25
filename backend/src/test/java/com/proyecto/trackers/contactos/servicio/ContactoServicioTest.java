package com.proyecto.trackers.contactos.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import com.proyecto.trackers.contactos.dto.ActualizarContactoSolicitud;
import com.proyecto.trackers.contactos.dto.InteraccionSolicitud;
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
import com.proyecto.trackers.contactos.repositorio.ContactoRepository;
import com.proyecto.trackers.contactos.repositorio.InteraccionContactoRepository;
import com.proyecto.trackers.contactos.modelo.Contacto;
import com.proyecto.trackers.contactos.modelo.InteraccionContacto;

/**
 * Cubre la lógica de negocio del Tracker 1: el upsert del CSV nunca pisa los campos que el
 * usuario gestiona a mano (etapa, notas, relación), y el score se recalcula cuando cambian las
 * señales que lo componen (nueva interacción, próxima acción, etc.).
 */
@ExtendWith(MockitoExtension.class)
class ContactoServicioTest {

    @Mock
    private ContactoRepository contactoRepositorio;

    @Mock
    private InteraccionContactoRepository interaccionRepositorio;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private ContactoServicio servicio;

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
    void importarCsv_conContactoNuevo_loCreaEnEtapaContactadoYCalculaElScore() {
        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.of(perfilDePrueba()));
        when(contactoRepositorio.findByUsuarioIdAndUrlLinkedin(USUARIO_ID, "https://linkedin.com/in/ada")).thenReturn(Optional.empty());
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resumen = servicio.importarCsv(csvConUnaFila("https://linkedin.com/in/ada"));

        assertThat(resumen.contactosNuevos()).isEqualTo(1);
        assertThat(resumen.contactosActualizados()).isZero();

        var capturador = org.mockito.ArgumentCaptor.forClass(Contacto.class);
        verify(contactoRepositorio).save(capturador.capture());
        assertThat(capturador.getValue().getEtapa()).isEqualTo("contactado");
        // 40 (empresa coincide con industriasInteres) + 30 (contexto/posición coincide con rolBuscado)
        assertThat(capturador.getValue().getScoreAlineacion()).isEqualTo(70);
    }

    @Test
    void importarCsv_conContactoExistente_noPisaNotasNiEtapaYaSeteados() {
        Contacto existente = new Contacto();
        existente.setNombre("Ada Vieja");
        existente.setUrlLinkedin("https://linkedin.com/in/ada");
        existente.setNotas("Ya hablamos por privado el mes pasado");
        existente.setEtapa("activo");
        existente.setUltimoContacto(LocalDate.of(2020, 1, 1));

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.of(perfilDePrueba()));
        when(contactoRepositorio.findByUsuarioIdAndUrlLinkedin(USUARIO_ID, "https://linkedin.com/in/ada")).thenReturn(Optional.of(existente));
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));

        servicio.importarCsv(csvConUnaFila("https://linkedin.com/in/ada"));

        assertThat(existente.getNombre()).isEqualTo("Ada Lovelace"); // sí se actualiza desde el CSV
        assertThat(existente.getNotas()).isEqualTo("Ya hablamos por privado el mes pasado"); // no se toca
        assertThat(existente.getEtapa()).isEqualTo("activo"); // no se toca
        assertThat(existente.getUltimoContacto()).isEqualTo(LocalDate.of(2020, 1, 1)); // no se pisa una fecha ya cargada
    }

    @Test
    void actualizar_conCamposNulosEnElBody_dejaElRestoSinTocar() {
        UUID id = UUID.randomUUID();
        Contacto contacto = new Contacto();
        contacto.setNombre("Grace");
        contacto.setNotas("nota original");
        contacto.setEtapa("objetivo");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(contactoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(contacto));
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.empty());

        var respuesta = servicio.actualizar(id, new ActualizarContactoSolicitud(
                null, null, null, null, "contactado", null, null, null, null, null, null, null));

        assertThat(respuesta.etapa()).isEqualTo("contactado");
        assertThat(respuesta.notas()).isEqualTo("nota original"); // no vino en el body, no se toca
    }

    @Test
    void agregarInteraccion_actualizaUltimoContactoYRecalculaElScore() {
        UUID id = UUID.randomUUID();
        Contacto contacto = new Contacto();
        contacto.setId(id);
        contacto.setNombre("Linus");
        contacto.setEmpresa("Mercado Libre");

        when(contextoUsuarioActual.usuarioId()).thenReturn(USUARIO_ID);
        when(contactoRepositorio.findByIdAndUsuarioId(id, USUARIO_ID)).thenReturn(Optional.of(contacto));
        when(contactoRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(interaccionRepositorio.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(perfilServicio.obtenerSiExiste()).thenReturn(Optional.of(perfilDePrueba()));
        when(interaccionRepositorio.findAllByContactoIdOrderByFechaDesc(id))
                .thenReturn(List.of(new InteraccionContacto()));

        LocalDate fecha = LocalDate.of(2026, 3, 1);
        servicio.agregarInteraccion(id, new InteraccionSolicitud("mensaje", fecha, "le escribí por LinkedIn"));

        assertThat(contacto.getUltimoContacto()).isEqualTo(fecha);
        assertThat(contacto.getScoreAlineacion()).isEqualTo(50); // 40 empresa + 10 interacción previa
    }
}
