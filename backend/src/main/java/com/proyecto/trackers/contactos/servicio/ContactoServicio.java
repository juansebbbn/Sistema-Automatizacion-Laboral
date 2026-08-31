package com.proyecto.trackers.contactos.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.servicio.ResumenPerfilTexto;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import com.proyecto.trackers.contactos.servicio.ImportadorConnectionsCsv.ContactoCsv;
import com.proyecto.trackers.contactos.dto.ActualizarContactoSolicitud;
import com.proyecto.trackers.contactos.dto.AnalisisPerfilRespuesta;
import com.proyecto.trackers.contactos.dto.AnalizarPerfilSolicitud;
import com.proyecto.trackers.contactos.dto.ContactoRespuesta;
import com.proyecto.trackers.contactos.dto.CrearContactoSolicitud;
import com.proyecto.trackers.contactos.dto.GuiaBusquedaSolicitud;
import com.proyecto.trackers.contactos.dto.InteraccionRespuesta;
import com.proyecto.trackers.contactos.dto.InteraccionSolicitud;
import com.proyecto.trackers.contactos.dto.ResumenImportacion;
import com.proyecto.trackers.contactos.dto.TextoGeneradoRespuesta;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import com.proyecto.trackers.contactos.repositorio.ContactoRepository;
import com.proyecto.trackers.contactos.repositorio.InteraccionContactoRepository;
import com.proyecto.trackers.contactos.modelo.Contacto;
import com.proyecto.trackers.contactos.modelo.InteraccionContacto;
import com.proyecto.trackers.contactos.excepcion.ContactoNoEncontradoExcepcion;

/**
 * Tracker 1 — Contactos (CAMBIOS.md, 20/08/2026; reemplaza a NetworkingServicio). Alta manual o
 * por importación del Connections.csv de LinkedIn — nunca se scrapea ni se busca nada por cuenta
 * propia, el sistema solo procesa lo que el usuario sube (principio rector, SPEC.md sección 1).
 */
@Service
public class ContactoServicio {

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
            - Relación: %s
            - Cómo lo conocí / contexto: %s
            - Notas guardadas sobre esta relación: %s
            - Tiempo desde el último contacto registrado: %s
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

    private static final String PROMPT_SISTEMA_ANALIZAR_PERFIL = """
            Sos un asistente de networking profesional que analiza el perfil de LinkedIn de UNA \
            persona (pegado a mano por el usuario, nunca scrapeado) contra el perfil de marca \
            personal del usuario, para decidir si vale la pena contactarla y cómo. Respondés \
            ÚNICAMENTE con un JSON válido, sin texto adicional ni bloque de código markdown, con \
            esta forma exacta: {"scoreCompatibilidad": 0-100, "porQueValeLaPena": "2-3 frases con \
            las señales concretas del perfil que la hacen valiosa para este usuario", \
            "comoAbordarlo": "1-2 frases con el ángulo o excusa concreta para escribirle", \
            "mensajeApertura": "mensaje de 50-70 palabras, listo para enviar"}

            Reglas para "mensajeApertura": mismo criterio que un mensaje de reconexión — breve, \
            cálido pero profesional, sin sonar a plantilla genérica, y sin pedir nada de entrada.

            Perfil de marca personal del usuario (para calibrar el score y la voz del mensaje):
            %s
            """;

    private static final String PROMPT_USUARIO_ANALIZAR_PERFIL = """
            Texto del perfil de LinkedIn a analizar:
            \"\"\"
            %s
            \"\"\"
            """;

    private final ContactoRepository contactoRepositorio;
    private final InteraccionContactoRepository interaccionRepositorio;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public ContactoServicio(ContactoRepository contactoRepositorio,
                             InteraccionContactoRepository interaccionRepositorio,
                             PerfilMarcaPersonalServicio perfilServicio,
                             AnthropicCliente anthropicCliente,
                             ContextoUsuarioActual contextoUsuarioActual) {
        this.contactoRepositorio = contactoRepositorio;
        this.interaccionRepositorio = interaccionRepositorio;
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public ContactoRespuesta crear(CrearContactoSolicitud solicitud) {
        Contacto contacto = new Contacto();
        contacto.setUsuarioId(contextoUsuarioActual.usuarioId());
        contacto.setNombre(solicitud.nombre());
        contacto.setContexto(solicitud.contexto());
        contacto.setEmpresa(solicitud.empresa());
        contacto.setRelacion(solicitud.relacion());
        if (solicitud.etapa() != null) contacto.setEtapa(solicitud.etapa());
        contacto.setUltimoContacto(solicitud.ultimoContacto());
        contacto.setProximaAccion(solicitud.proximaAccion());
        contacto.setProximaAccionFecha(solicitud.proximaAccionFecha());
        contacto.setCanalPreferido(solicitud.canalPreferido());
        contacto.setNotas(solicitud.notas());
        contacto.setTags(solicitud.tags());

        recalcularScore(contacto, LocalDate.now());
        return ContactoRespuesta.desdeEntidad(contactoRepositorio.save(contacto));
    }

    public ResumenImportacion importarCsv(InputStream archivo) {
        List<ContactoCsv> filas = ImportadorConnectionsCsv.parsear(archivo);
        Optional<PerfilMarcaPersonalRespuesta> perfil = perfilServicio.obtenerSiExiste();
        LocalDate hoy = LocalDate.now();
        UUID usuarioId = contextoUsuarioActual.usuarioId();

        int nuevos = 0;
        int actualizados = 0;

        for (ContactoCsv fila : filas) {
            Optional<Contacto> existente = fila.url().isBlank()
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
        return contactoRepositorio.findAllByUsuarioIdOrderByProximaAccionFechaAsc(contextoUsuarioActual.usuarioId()).stream()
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

    /** Cubre tanto la edición de campos como "mover de etapa" (la solicitud trae el nuevo valor de etapa). */
    public ContactoRespuesta actualizar(UUID id, ActualizarContactoSolicitud solicitud) {
        Contacto contacto = obtenerEntidadOLanzar(id);

        if (solicitud.nombre() != null) contacto.setNombre(solicitud.nombre());
        if (solicitud.contexto() != null) contacto.setContexto(solicitud.contexto());
        if (solicitud.empresa() != null) contacto.setEmpresa(solicitud.empresa());
        if (solicitud.relacion() != null) contacto.setRelacion(solicitud.relacion());
        if (solicitud.etapa() != null) contacto.setEtapa(solicitud.etapa());
        if (solicitud.ultimoContacto() != null) contacto.setUltimoContacto(solicitud.ultimoContacto());
        if (solicitud.proximaAccion() != null) contacto.setProximaAccion(solicitud.proximaAccion());
        if (solicitud.proximaAccionFecha() != null) contacto.setProximaAccionFecha(solicitud.proximaAccionFecha());
        if (solicitud.canalPreferido() != null) contacto.setCanalPreferido(solicitud.canalPreferido());
        if (solicitud.notas() != null) contacto.setNotas(solicitud.notas());
        if (solicitud.tags() != null) contacto.setTags(solicitud.tags());
        if (solicitud.urlLinkedin() != null) contacto.setUrlLinkedin(solicitud.urlLinkedin());

        recalcularScore(contacto, LocalDate.now());
        return ContactoRespuesta.desdeEntidad(contactoRepositorio.save(contacto));
    }

    public void eliminar(UUID id) {
        Contacto contacto = obtenerEntidadOLanzar(id);
        contactoRepositorio.delete(contacto);
    }

    public InteraccionRespuesta agregarInteraccion(UUID contactoId, InteraccionSolicitud solicitud) {
        Contacto contacto = obtenerEntidadOLanzar(contactoId);

        InteraccionContacto interaccion = new InteraccionContacto();
        interaccion.setContacto(contacto);
        interaccion.setTipo(solicitud.tipo());
        interaccion.setFecha(solicitud.fecha() != null ? solicitud.fecha() : LocalDate.now());
        interaccion.setDetalle(solicitud.detalle());
        InteraccionContacto guardada = interaccionRepositorio.save(interaccion);

        if (contacto.getUltimoContacto() == null || interaccion.getFecha().isAfter(contacto.getUltimoContacto())) {
            contacto.setUltimoContacto(interaccion.getFecha());
        }
        recalcularScore(contacto, LocalDate.now());
        contactoRepositorio.save(contacto);

        return InteraccionRespuesta.desdeEntidad(guardada);
    }

    public TextoGeneradoRespuesta generarMensajeReconexion(UUID contactoId) {
        Contacto contacto = obtenerEntidadOLanzar(contactoId);
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptSistema = PROMPT_SISTEMA_RECONEXION.formatted(ResumenPerfilTexto.construir(perfil));
        String promptUsuario = PROMPT_USUARIO_RECONEXION.formatted(
                valorODefecto(contacto.getRelacion(), "sin especificar"),
                valorODefecto(contacto.getContexto(), "sin especificar"),
                valorODefecto(contacto.getNotas(), "sin notas guardadas"),
                describirTiempoDesde(contacto.getUltimoContacto()));

        return anthropicCliente.generarJson(promptSistema, promptUsuario, TextoGeneradoRespuesta.class);
    }

    public TextoGeneradoRespuesta generarGuiaBusqueda(GuiaBusquedaSolicitud solicitud) {
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptSistema = PROMPT_SISTEMA_GUIA_BUSQUEDA.formatted(ResumenPerfilTexto.construir(perfil));
        String promptUsuario = PROMPT_USUARIO_GUIA_BUSQUEDA.formatted(solicitud.contexto());

        return anthropicCliente.generarJson(promptSistema, promptUsuario, TextoGeneradoRespuesta.class);
    }

    /** Analiza un perfil de LinkedIn pegado a mano por el usuario — nunca se hace fetch ni scraping (principio rector). */
    public AnalisisPerfilRespuesta analizarPerfil(AnalizarPerfilSolicitud solicitud) {
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptSistema = PROMPT_SISTEMA_ANALIZAR_PERFIL.formatted(ResumenPerfilTexto.construir(perfil));
        String promptUsuario = PROMPT_USUARIO_ANALIZAR_PERFIL.formatted(solicitud.texto());

        return anthropicCliente.generarJson(promptSistema, promptUsuario, AnalisisPerfilRespuesta.class);
    }

    /**
     * Un contacto importado del CSV ya es una conexión real de LinkedIn (no un "objetivo" en frío
     * todavía sin contactar), así que arranca en la etapa "contactado" — decisión documentada en
     * PROGRESO.md, no estaba especificada. La posición del CSV se guarda en "contexto" (no hay un
     * campo propio de "posición actual" en el esquema nuevo) solo si el contacto es nuevo.
     */
    private void crearDesdeCsv(ContactoCsv fila, Optional<PerfilMarcaPersonalRespuesta> perfil, LocalDate hoy,
                                UUID usuarioId) {
        Contacto contacto = new Contacto();
        contacto.setUsuarioId(usuarioId);
        contacto.setNombre(nombreCompleto(fila));
        contacto.setEtapa("contactado");
        contacto.setContexto(vacioANull(fila.posicion()));
        contacto.setEmpresa(vacioANull(fila.empresa()));
        contacto.setUrlLinkedin(vacioANull(fila.url()));
        contacto.setUltimoContacto(fila.conectadoEl());

        perfil.ifPresent(p -> contacto.setScoreAlineacion(
                CalculadoraScoreAlineacion.calcular(contacto, p, false, hoy)));

        contactoRepositorio.save(contacto);
    }

    /** Solo actualiza los campos que vienen del CSV — nunca toca etapa, notas, tags ni relación cargados a mano. */
    private void actualizarDesdeCsv(Contacto contacto, ContactoCsv fila,
                                     Optional<PerfilMarcaPersonalRespuesta> perfil, LocalDate hoy) {
        contacto.setNombre(nombreCompleto(fila));
        if (vacioANull(fila.empresa()) != null) contacto.setEmpresa(fila.empresa());

        perfil.ifPresent(p -> recalcularScore(contacto, hoy));
        contactoRepositorio.save(contacto);
    }

    private void recalcularScore(Contacto contacto, LocalDate hoy) {
        perfilServicio.obtenerSiExiste().ifPresent(perfil -> {
            boolean tieneInteraccionPrevia = contacto.getId() != null
                    && !interaccionRepositorio.findAllByContactoIdOrderByFechaDesc(contacto.getId()).isEmpty();
            contacto.setScoreAlineacion(
                    CalculadoraScoreAlineacion.calcular(contacto, perfil, tieneInteraccionPrevia, hoy));
        });
    }

    private Contacto obtenerEntidadOLanzar(UUID id) {
        return contactoRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new ContactoNoEncontradoExcepcion("No existe un contacto con id " + id));
    }

    private static String nombreCompleto(ContactoCsv fila) {
        return fila.apellido() == null || fila.apellido().isBlank()
                ? fila.nombre()
                : fila.nombre() + " " + fila.apellido();
    }

    private static String vacioANull(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor;
    }

    private static String valorODefecto(String valor, String porDefecto) {
        return (valor == null || valor.isBlank()) ? porDefecto : valor;
    }

    private static String describirTiempoDesde(LocalDate fecha) {
        if (fecha == null) {
            return "sin contacto registrado todavía";
        }
        long dias = ChronoUnit.DAYS.between(fecha, LocalDate.now());
        if (dias < 30) return "hace menos de un mes";
        if (dias < 365) return "hace " + (dias / 30) + " meses";
        return "hace más de un año";
    }
}
