package com.proyecto.contenido;

import com.proyecto.auth.ContextoUsuarioActual;
import com.proyecto.claude.AnthropicCliente;
import com.proyecto.contenido.dto.AutocriticaClaude;
import com.proyecto.contenido.dto.BorradorClaude;
import com.proyecto.contenido.dto.GenerarContenidoSolicitud;
import com.proyecto.contenido.dto.PosteoGeneradoRespuesta;
import com.proyecto.onboarding.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.ResumenPerfilTexto;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Generador de contenido (documentacion/SPEC.md sección 8). Por cada formato tildado arma un
 * prompt independiente (few-shot filtrado por formato + pilar, más el perfil de marca personal),
 * genera un borrador, lo pasa por un loop de autocrítica de una sola vuelta (sección 8.1 punto 3:
 * "se regenera una vez más" — no es un loop indefinido, es a lo sumo un reintento), y persiste
 * el resultado final.
 */
@Service
public class ContenidoServicio {

    // Tope de ejemplos que entran al prompt — con más de esto el prompt crece sin agregar señal
    // real (SPEC.md sección 8.3 espera 5-10 ejemplos por formato en la biblioteca completa, no
    // que todos entren en cada llamada).
    private static final int MAXIMO_EJEMPLOS_EN_PROMPT = 4;

    private static final String PROMPT_SISTEMA_GENERAR = """
            Sos un generador de contenido para LinkedIn, especializado en el formato "%s" (%s). \
            Escribís posteos originales en español, en la voz y tono del perfil de marca personal \
            que te paso, calibrando la calidad contra los ejemplos de referencia (sin copiarlos).

            Reglas de calidad no negociables:
            - Nunca incluyas links externos en el cuerpo del texto — contenido 100%% nativo.
            - Cerrá siempre con una pregunta que invite a comentar.
            - Respetá el tono del perfil y NUNCA escribas nada que contradiga su línea roja.
            - La longitud y estructura deben ser coherentes con el formato "%s".
            %s

            Ejemplos de referencia de este formato (para calibrar el estándar de calidad, no para copiar):
            %s

            Perfil de marca personal del usuario:
            %s

            Respondé ÚNICAMENTE con un JSON válido, sin texto adicional ni bloque de código \
            markdown, con esta forma exacta:
            {"contenido": "el copy completo del posteo en español", "guiaVisual": %s}
            """;

    private static final String PROMPT_USUARIO_GENERAR = """
            Tema: %s
            %s
            """;

    private static final String PROMPT_SISTEMA_CRITICA = """
            Sos un editor exigente de contenido para LinkedIn. Evaluás un borrador contra esta \
            rúbrica y respondés ÚNICAMENTE con un JSON válido, sin texto adicional, con esta \
            forma exacta:
            {"aprobado": true o false, "observaciones": "qué corregir puntualmente si aprobado \
            es false, o cadena vacía si es true"}

            Rúbrica:
            1. ¿Tiene un hook claro en las primeras líneas?
            2. ¿Es contenido nativo, sin ningún link externo en el cuerpo?
            3. ¿Cierra con una pregunta que invite a comentar?
            4. ¿Respeta el tono del perfil de marca personal y no contradice su línea roja?
            5. ¿La longitud y estructura coinciden con el formato "%s" pedido?

            Perfil de marca personal (para chequear tono y línea roja):
            %s
            """;

    private static final String PROMPT_USUARIO_CRITICA = """
            Borrador a evaluar:
            \"\"\"
            %s
            \"\"\"
            """;

    private final EjemploContenidoRepository ejemploRepositorio;
    private final PosteoGeneradoRepository posteoRepositorio;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public ContenidoServicio(EjemploContenidoRepository ejemploRepositorio,
                              PosteoGeneradoRepository posteoRepositorio,
                              PerfilMarcaPersonalServicio perfilServicio,
                              AnthropicCliente anthropicCliente,
                              ContextoUsuarioActual contextoUsuarioActual) {
        this.ejemploRepositorio = ejemploRepositorio;
        this.posteoRepositorio = posteoRepositorio;
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public List<PosteoGeneradoRespuesta> generar(GenerarContenidoSolicitud solicitud) {
        solicitud.formatos().forEach(CatalogoFormatos::obtener); // valida todos antes de gastar ninguna llamada a Claude

        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();
        String resumenPerfil = ResumenPerfilTexto.construir(perfil);

        return solicitud.formatos().stream()
                .map(formato -> generarParaFormato(solicitud.tema(), formato, solicitud.formatos(), resumenPerfil))
                .toList();
    }

    public List<PosteoGeneradoRespuesta> obtenerHistorial() {
        return posteoRepositorio.findAllByUsuarioIdOrderByCreadoEnDesc(contextoUsuarioActual.usuarioId()).stream()
                .map(PosteoGeneradoRespuesta::desdeEntidad)
                .toList();
    }

    /**
     * Marcar un posteo como "usado" alimenta la biblioteca de ejemplos con ese mismo contenido
     * (SPEC.md sección 8.1, punto 4: "feedback loop con contenido real") — el pilar_contenido
     * del nuevo ejemplo se aproxima con el tema pedido, porque posteos_generados no guarda a qué
     * pilar del onboarding correspondía; en la práctica el tema suele ser una instancia concreta
     * de un pilar, así que sigue sirviendo como señal de matching futuro (SelectorEjemplos).
     */
    public PosteoGeneradoRespuesta actualizarEstado(UUID id, String nuevoEstado) {
        PosteoGenerado posteo = posteoRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new PosteoNoEncontradoExcepcion("No existe un posteo generado con id " + id));

        posteo.setEstado(nuevoEstado);
        PosteoGenerado guardado = posteoRepositorio.save(posteo);

        if ("usado".equals(nuevoEstado)) {
            guardarComoEjemploAprobado(guardado);
        }

        return PosteoGeneradoRespuesta.desdeEntidad(guardado);
    }

    private PosteoGeneradoRespuesta generarParaFormato(String tema, String formato,
                                                         List<String> formatosSolicitados, String resumenPerfil) {
        CatalogoFormatos.FormatoInfo info = CatalogoFormatos.obtener(formato);
        List<EjemploContenido> ejemplosRelevantes = SelectorEjemplos.seleccionarRelevantes(
                ejemploRepositorio.findByFormatoDisponiblesParaUsuario(formato, contextoUsuarioActual.usuarioId()),
                tema, MAXIMO_EJEMPLOS_EN_PROMPT);

        BorradorClaude borrador = generarBorrador(tema, info, ejemplosRelevantes, resumenPerfil, null);
        AutocriticaClaude critica = evaluarBorrador(borrador, info, resumenPerfil);

        boolean aprobadoEnPrimerIntento = critica.aprobado();
        if (!aprobadoEnPrimerIntento) {
            borrador = generarBorrador(tema, info, ejemplosRelevantes, resumenPerfil, critica.observaciones());
        }

        PosteoGenerado entidad = new PosteoGenerado();
        entidad.setUsuarioId(contextoUsuarioActual.usuarioId());
        entidad.setTema(tema);
        entidad.setFormatosSolicitados(formatosSolicitados);
        entidad.setFormato(formato);
        entidad.setContenidoGenerado(borrador.contenido());
        entidad.setGuiaVisualGenerada(borrador.guiaVisual());
        entidad.setPasoAutocritica(aprobadoEnPrimerIntento);

        return PosteoGeneradoRespuesta.desdeEntidad(posteoRepositorio.save(entidad));
    }

    private BorradorClaude generarBorrador(String tema, CatalogoFormatos.FormatoInfo info,
                                            List<EjemploContenido> ejemplos, String resumenPerfil,
                                            String observacionesCorreccion) {
        String instruccionGuiaVisual = info.visual()
                ? "Además del copy, generá una guía visual concreta y accionable: qué imagen/plantilla usar, dónde va cada texto superpuesto, qué estructura tiene la pieza."
                : "Este formato es solo texto — no generes guía visual, dejá ese campo en null.";
        String schemaGuiaVisual = info.visual()
                ? "\"descripción concreta de la pieza gráfica\""
                : "null";

        String promptSistema = PROMPT_SISTEMA_GENERAR.formatted(
                info.etiqueta(), info.descripcion(), info.etiqueta(), instruccionGuiaVisual,
                formatearEjemplos(ejemplos), resumenPerfil, schemaGuiaVisual);

        String bloqueCorreccion = observacionesCorreccion == null || observacionesCorreccion.isBlank()
                ? ""
                : "Corrección pedida sobre una versión anterior que no pasó la revisión de calidad: "
                        + observacionesCorreccion + "\nIncorporá esta corrección en la nueva versión.";
        String promptUsuario = PROMPT_USUARIO_GENERAR.formatted(tema, bloqueCorreccion);

        return anthropicCliente.generarJson(promptSistema, promptUsuario, BorradorClaude.class);
    }

    private AutocriticaClaude evaluarBorrador(BorradorClaude borrador, CatalogoFormatos.FormatoInfo info,
                                               String resumenPerfil) {
        String promptSistema = PROMPT_SISTEMA_CRITICA.formatted(info.etiqueta(), resumenPerfil);
        String promptUsuario = PROMPT_USUARIO_CRITICA.formatted(borrador.contenido());
        return anthropicCliente.generarJson(promptSistema, promptUsuario, AutocriticaClaude.class);
    }

    private String formatearEjemplos(List<EjemploContenido> ejemplos) {
        if (ejemplos.isEmpty()) {
            return "(todavía no hay ejemplos curados para este formato — generá igual, apoyándote solo en las reglas de calidad y el perfil).";
        }
        StringBuilder texto = new StringBuilder();
        for (int i = 0; i < ejemplos.size(); i++) {
            texto.append(i + 1).append(") ").append(ejemplos.get(i).getContenido()).append("\n\n");
        }
        return texto.toString();
    }

    private void guardarComoEjemploAprobado(PosteoGenerado posteo) {
        EjemploContenido nuevoEjemplo = new EjemploContenido();
        // usuarioId (no null) es lo que distingue este ejemplo personal de la biblioteca semilla
        // compartida — nunca se mezcla con la de otro usuario (ver javadoc de EjemploContenido).
        nuevoEjemplo.setUsuarioId(posteo.getUsuarioId());
        nuevoEjemplo.setFormato(posteo.getFormato());
        nuevoEjemplo.setPilarContenido(posteo.getTema());
        nuevoEjemplo.setContenido(posteo.getContenidoGenerado());
        nuevoEjemplo.setGuiaVisual(posteo.getGuiaVisualGenerada());
        nuevoEjemplo.setOrigen("aprobado_por_usuario");
        ejemploRepositorio.save(nuevoEjemplo);
    }
}
