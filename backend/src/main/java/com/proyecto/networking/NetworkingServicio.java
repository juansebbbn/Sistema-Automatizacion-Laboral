package com.proyecto.networking;

import com.proyecto.auth.ContextoUsuarioActual;
import com.proyecto.claude.AnthropicCliente;
import com.proyecto.networking.ImportadorConnectionsCsv.ContactoCsv;
import com.proyecto.networking.dto.ActualizarContactoSolicitud;
import com.proyecto.networking.dto.ContactoRespuesta;
import com.proyecto.networking.dto.GuiaBusquedaSolicitud;
import com.proyecto.networking.dto.InteraccionRespuesta;
import com.proyecto.networking.dto.InteraccionSolicitud;
import com.proyecto.networking.dto.ResumenImportacion;
import com.proyecto.networking.dto.TextoGeneradoRespuesta;
import com.proyecto.onboarding.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.ResumenPerfilTexto;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Tracker de networking (documentacion/SPEC.md sección 10). El flujo central es importar el
 * Connections.csv que exporta el propio usuario desde LinkedIn (RESEARCH.md sección 6.8) — nunca
 * se scrapea ni se busca nada por cuenta propia, el sistema solo procesa lo que el usuario sube.
 */
@Service
public class NetworkingServicio {

    private static final String PROMPT_SISTEMA_RECONEXION = """
            Sos un asistente que redacta mensajes cortos de reconexión de networking profesional \
            en español, en la voz del perfil de marca personal que te paso. Respondés ÚNICAMENTE \
            con un JSON válido, sin texto adicional, con esta forma exacta: {"texto": "el mensaje"}

            Reglas: el mensaje debe ser breve (50-70 palabras), cálido pero profesional, sin sonar \
            a plantilla genérica, y sin pedir nada de entrada — el objetivo es retomar contacto, \
            no pedir un favor en el primer mensaje.

            Perfil de marca personal del usuario (para que el mensaje suene a su voz):
            %s
            """;

    private static final String PROMPT_USUARIO_RECONEXION = """
            Contacto a quien le voy a escribir:
            - Tipo de contacto: %s
            - Cómo lo conocí: %s
            - Notas guardadas sobre esta relación: %s
            - Tiempo desde la última interacción registrada: %s
            """;

    private static final String PROMPT_SISTEMA_GUIA_BUSQUEDA = """
            Sos un asistente que sugiere términos de búsqueda para la barra de búsqueda de \
            LinkedIn — NUNCA buscás nada vos mismo, solo sugerís qué escribir. Respondés \
            ÚNICAMENTE con un JSON válido, sin texto adicional, con esta forma exacta: \
            {"texto": "una lista corta de términos/combinaciones de búsqueda sugeridas, en \
            texto plano, una por línea"}

            Perfil de marca personal del usuario (para calibrar a quién le conviene buscar):
            %s
            """;

    private static final String PROMPT_USUARIO_GUIA_BUSQUEDA = "A quién quiero encontrar: %s";

    private final ContactoNetworkingRepository contactoRepositorio;
    private final InteraccionNetworkingRepository interaccionRepositorio;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public NetworkingServicio(ContactoNetworkingRepository contactoRepositorio,
                               InteraccionNetworkingRepository interaccionRepositorio,
                               PerfilMarcaPersonalServicio perfilServicio,
                               AnthropicCliente anthropicCliente,
                               ContextoUsuarioActual contextoUsuarioActual) {
        this.contactoRepositorio = contactoRepositorio;
        this.interaccionRepositorio = interaccionRepositorio;
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public ResumenImportacion importarCsv(InputStream archivo) {
        List<ContactoCsv> filas = ImportadorConnectionsCsv.parsear(archivo);
        Optional<PerfilMarcaPersonalRespuesta> perfil = perfilServicio.obtenerSiExiste();
        LocalDate hoy = LocalDate.now();
        UUID usuarioId = contextoUsuarioActual.usuarioId();

        int nuevos = 0;
        int actualizados = 0;

        for (ContactoCsv fila : filas) {
            Optional<ContactoNetworking> existente = fila.url().isBlank()
                    ? Optional.empty()
                    : contactoRepositorio.findByUsuarioIdAndUrlLinkedin(usuarioId, fila.url());

            if (existente.isPresent()) {
                actualizarDesdeCsv(existente.get(), fila, perfil, hoy);
                actualizados++;
            } else {
                crearDesdeCsv(fila, perfil, hoy, usuarioId);
                nuevos++;
            }
        }

        return new ResumenImportacion(nuevos, actualizados, 0);
    }

    public List<ContactoRespuesta> listar() {
        return contactoRepositorio.findAllByUsuarioIdOrderByScoreAlineacionDescNombreAsc(contextoUsuarioActual.usuarioId()).stream()
                .map(ContactoRespuesta::desdeEntidad)
                .toList();
    }

    public ContactoRespuesta obtener(UUID id) {
        return ContactoRespuesta.desdeEntidad(obtenerEntidadOLanzar(id));
    }

    public List<InteraccionRespuesta> obtenerInteracciones(UUID contactoId) {
        obtenerEntidadOLanzar(contactoId); // valida que el contacto sea del usuario actual antes de listar
        return interaccionRepositorio.findAllByContactoIdOrderByFechaDesc(contactoId).stream()
                .map(InteraccionRespuesta::desdeEntidad)
                .toList();
    }

    public ContactoRespuesta actualizar(UUID id, ActualizarContactoSolicitud solicitud) {
        ContactoNetworking contacto = obtenerEntidadOLanzar(id);

        if (solicitud.nivelPrioridad() != null) contacto.setNivelPrioridad(solicitud.nivelPrioridad());
        if (solicitud.tipoContacto() != null) contacto.setTipoContacto(solicitud.tipoContacto());
        if (solicitud.empresaObjetivo() != null) contacto.setEmpresaObjetivo(solicitud.empresaObjetivo());
        if (solicitud.origenConexion() != null) contacto.setOrigenConexion(solicitud.origenConexion());
        if (solicitud.estadoRelacion() != null) contacto.setEstadoRelacion(solicitud.estadoRelacion());
        if (solicitud.proximaAccion() != null) contacto.setProximaAccion(solicitud.proximaAccion());
        if (solicitud.fechaRecordatorio() != null) contacto.setFechaRecordatorio(solicitud.fechaRecordatorio());
        if (solicitud.notas() != null) contacto.setNotas(solicitud.notas());
        if (solicitud.tags() != null) contacto.setTags(solicitud.tags());

        recalcularScore(contacto, LocalDate.now());

        return ContactoRespuesta.desdeEntidad(contactoRepositorio.save(contacto));
    }

    public InteraccionRespuesta agregarInteraccion(UUID contactoId, InteraccionSolicitud solicitud) {
        ContactoNetworking contacto = obtenerEntidadOLanzar(contactoId);

        InteraccionNetworking interaccion = new InteraccionNetworking();
        interaccion.setContacto(contacto);
        interaccion.setTipo(solicitud.tipo());
        interaccion.setFecha(solicitud.fecha() != null ? solicitud.fecha() : LocalDate.now());
        interaccion.setDetalle(solicitud.detalle());
        InteraccionNetworking guardada = interaccionRepositorio.save(interaccion);

        if (contacto.getUltimaInteraccion() == null || interaccion.getFecha().isAfter(contacto.getUltimaInteraccion())) {
            contacto.setUltimaInteraccion(interaccion.getFecha());
        }
        recalcularScore(contacto, LocalDate.now());
        contactoRepositorio.save(contacto);

        return InteraccionRespuesta.desdeEntidad(guardada);
    }

    public TextoGeneradoRespuesta generarMensajeReconexion(UUID contactoId) {
        ContactoNetworking contacto = obtenerEntidadOLanzar(contactoId);
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptSistema = PROMPT_SISTEMA_RECONEXION.formatted(ResumenPerfilTexto.construir(perfil));
        String promptUsuario = PROMPT_USUARIO_RECONEXION.formatted(
                valorODefecto(contacto.getTipoContacto(), "sin especificar"),
                valorODefecto(contacto.getOrigenConexion(), "sin especificar"),
                valorODefecto(contacto.getNotas(), "sin notas guardadas"),
                describirTiempoDesde(contacto.getUltimaInteraccion()));

        return anthropicCliente.generarJson(promptSistema, promptUsuario, TextoGeneradoRespuesta.class);
    }

    public TextoGeneradoRespuesta generarGuiaBusqueda(GuiaBusquedaSolicitud solicitud) {
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptSistema = PROMPT_SISTEMA_GUIA_BUSQUEDA.formatted(ResumenPerfilTexto.construir(perfil));
        String promptUsuario = PROMPT_USUARIO_GUIA_BUSQUEDA.formatted(solicitud.contexto());

        return anthropicCliente.generarJson(promptSistema, promptUsuario, TextoGeneradoRespuesta.class);
    }

    private void crearDesdeCsv(ContactoCsv fila, Optional<PerfilMarcaPersonalRespuesta> perfil, LocalDate hoy,
                                UUID usuarioId) {
        ContactoNetworking contacto = new ContactoNetworking();
        contacto.setUsuarioId(usuarioId);
        contacto.setNombre(fila.nombre());
        contacto.setApellido(vacioANull(fila.apellido()));
        contacto.setEmpresaActual(vacioANull(fila.empresa()));
        contacto.setPosicionActual(vacioANull(fila.posicion()));
        contacto.setUrlLinkedin(vacioANull(fila.url()));
        contacto.setPrimeraConexion(fila.primeraConexion());

        perfil.ifPresent(p -> {
            int score = CalculadoraScoreAlineacion.calcular(contacto, p, false, hoy);
            contacto.setScoreAlineacion(score);
            contacto.setNivelPrioridad(CalculadoraScoreAlineacion.sugerirNivelPrioridad(score));
        });

        contactoRepositorio.save(contacto);
    }

    /** Solo actualiza los campos que vienen del CSV — nunca toca prioridad, notas, tags, ni estado de la relación (SPEC.md sección 10.1). */
    private void actualizarDesdeCsv(ContactoNetworking contacto, ContactoCsv fila,
                                     Optional<PerfilMarcaPersonalRespuesta> perfil, LocalDate hoy) {
        contacto.setNombre(fila.nombre());
        contacto.setApellido(vacioANull(fila.apellido()));
        contacto.setEmpresaActual(vacioANull(fila.empresa()));
        contacto.setPosicionActual(vacioANull(fila.posicion()));
        if (contacto.getPrimeraConexion() == null && fila.primeraConexion() != null) {
            contacto.setPrimeraConexion(fila.primeraConexion());
        }

        perfil.ifPresent(p -> recalcularScore(contacto, hoy));

        contactoRepositorio.save(contacto);
    }

    /** Solo se usa con contactos ya persistidos (el alta desde CSV calcula el score directo, sin pasar por acá). */
    private void recalcularScore(ContactoNetworking contacto, LocalDate hoy) {
        perfilServicio.obtenerSiExiste().ifPresent(perfil -> {
            boolean tieneInteraccionPrevia = !interaccionRepositorio
                    .findAllByContactoIdOrderByFechaDesc(contacto.getId())
                    .isEmpty();
            contacto.setScoreAlineacion(
                    CalculadoraScoreAlineacion.calcular(contacto, perfil, tieneInteraccionPrevia, hoy));
        });
    }

    private ContactoNetworking obtenerEntidadOLanzar(UUID id) {
        return contactoRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new ContactoNoEncontradoExcepcion("No existe un contacto con id " + id));
    }

    private static String vacioANull(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor;
    }

    private static String valorODefecto(String valor, String porDefecto) {
        return (valor == null || valor.isBlank()) ? porDefecto : valor;
    }

    private static String describirTiempoDesde(LocalDate fecha) {
        if (fecha == null) {
            return "sin interacciones registradas todavía";
        }
        long dias = ChronoUnit.DAYS.between(fecha, LocalDate.now());
        if (dias < 30) return "hace menos de un mes";
        if (dias < 365) return "hace " + (dias / 30) + " meses";
        return "hace más de un año";
    }
}
