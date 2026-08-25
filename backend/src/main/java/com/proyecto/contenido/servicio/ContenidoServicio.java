package com.proyecto.contenido.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.claude.cliente.AnthropicCliente.ImagenAdjunta;
import com.proyecto.contenido.dto.AutocriticaClaude;
import com.proyecto.contenido.dto.BorradorClaude;
import com.proyecto.contenido.dto.GenerarContenidoSolicitud;
import com.proyecto.contenido.dto.ImagenEjemploRespuesta;
import com.proyecto.contenido.dto.PosteoGeneradoRespuesta;
import com.proyecto.contenido.dto.PromptGeneradoClaude;
import com.proyecto.contenido.dto.PromptYoutubeRespuesta;
import com.proyecto.contenido.youtube.ExtractorYoutube;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.servicio.ResumenPerfilTexto;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import com.proyecto.contenido.repositorio.EjemploContenidoRepository;
import com.proyecto.contenido.repositorio.PosteoGeneradoRepository;
import com.proyecto.contenido.repositorio.ImagenEjemploContenidoRepository;
import com.proyecto.contenido.repositorio.ImagenEjemploPreferenciaRepository;
import com.proyecto.contenido.modelo.ArchivoImagen;
import com.proyecto.contenido.modelo.ImagenEjemploContenido;
import com.proyecto.contenido.modelo.EjemploContenido;
import com.proyecto.contenido.modelo.PosteoGenerado;
import com.proyecto.contenido.modelo.CatalogoFormatos;
import com.proyecto.contenido.excepcion.PosteoNoEncontradoExcepcion;
import com.proyecto.contenido.excepcion.ImagenEjemploNoEncontradaExcepcion;
import com.proyecto.contenido.modelo.ImagenEjemploPreferencia;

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

    // Mismo criterio que MAXIMO_EJEMPLOS_EN_PROMPT, pero para la biblioteca de imágenes de
    // ejemplo (CAMBIOS.md, 21/08/2026) — un tope bajo también evita mandar de más a la API de
    // imágenes de Claude, que cobra por tokens de imagen igual que por texto.
    private static final int MAXIMO_IMAGENES_EN_PROMPT = 4;

    // Tope de caracteres de la transcripción de YouTube que se le manda a Claude para sintetizar
    // el prompt — un video largo puede tener una transcripción de decenas de miles de caracteres,
    // y no hace falta el video completo para captar el tema central.
    private static final int MAXIMO_CARACTERES_TRANSCRIPCION = 12_000;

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
            %s

            Ejemplos de referencia de este formato (para calibrar el estándar de calidad, no para copiar):
            %s

            Perfil de marca personal del usuario:
            %s

            Respondé ÚNICAMENTE con un JSON válido, sin texto adicional ni bloque de código \
            markdown, con esta forma exacta:
            {"contenido": "el copy completo del posteo en español", "guiaVisual": %s}
            """;

    private static final String INSTRUCCION_IMAGENES_EJEMPLO =
            "Además de los ejemplos de texto, te adjunto imágenes reales de piezas de este formato "
                    + "que ya funcionaron — usalas como referencia real de composición y estilo visual "
                    + "(no las describas, son solo referencia).";

    private static final String PROMPT_SISTEMA_YOUTUBE = """
            A partir del contenido de un video de YouTube, generá un prompt de tema claro, \
            específico y accionable para escribir un posteo de LinkedIn inspirado en ese video — \
            no un resumen del video, sino un ángulo concreto que la persona pueda desarrollar con \
            su propia voz y experiencia.

            Respondé ÚNICAMENTE con un JSON válido, sin texto adicional ni bloque de código \
            markdown, con esta forma exacta:
            {"prompt": "el prompt de tema en español, entre 1 y 3 oraciones"}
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
    private final ImagenEjemploContenidoRepository imagenRepositorio;
    private final ImagenEjemploPreferenciaRepository preferenciaRepositorio;
    private final AlmacenImagenesEjemplo almacenImagenes;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;
    private final ExtractorYoutube extractorYoutube;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public ContenidoServicio(EjemploContenidoRepository ejemploRepositorio,
                              PosteoGeneradoRepository posteoRepositorio,
                              ImagenEjemploContenidoRepository imagenRepositorio,
                              ImagenEjemploPreferenciaRepository preferenciaRepositorio,
                              AlmacenImagenesEjemplo almacenImagenes,
                              PerfilMarcaPersonalServicio perfilServicio,
                              AnthropicCliente anthropicCliente,
                              ExtractorYoutube extractorYoutube,
                              ContextoUsuarioActual contextoUsuarioActual) {
        this.ejemploRepositorio = ejemploRepositorio;
        this.posteoRepositorio = posteoRepositorio;
        this.imagenRepositorio = imagenRepositorio;
        this.preferenciaRepositorio = preferenciaRepositorio;
        this.almacenImagenes = almacenImagenes;
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
        this.extractorYoutube = extractorYoutube;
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
     * de un pilar, así que sigue sirviendo como señal de matching futuro (SelectorEjemplos). Las
     * imágenes que participaron de la generación suman a la preferencia de este usuario por esas
     * imágenes, igual señal que un "me gusta" manual (ver marcarMeGusta).
     */
    public PosteoGeneradoRespuesta actualizarEstado(UUID id, String nuevoEstado) {
        PosteoGenerado posteo = posteoRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new PosteoNoEncontradoExcepcion("No existe un posteo generado con id " + id));

        posteo.setEstado(nuevoEstado);
        PosteoGenerado guardado = posteoRepositorio.save(posteo);

        if ("usado".equals(nuevoEstado)) {
            guardarComoEjemploAprobado(guardado);
            for (ImagenEjemploContenido imagen : guardado.getImagenesUsadas()) {
                sumarPreferencia(guardado.getUsuarioId(), imagen.getId());
            }
        }

        return PosteoGeneradoRespuesta.desdeEntidad(guardado);
    }

    // --- Biblioteca de imágenes de ejemplo — carpeta compartida en disco (CAMBIOS.md, 21/08/2026) ---

    public List<ImagenEjemploRespuesta> listarImagenesEjemplo(String formato) {
        CatalogoFormatos.obtener(formato);
        sincronizarDesdeDisco(formato);
        List<ImagenEjemploContenido> imagenes = imagenRepositorio.findByFormatoOrderByCreadoEnDesc(formato);
        Map<UUID, Integer> preferencias = obtenerPreferenciasPropias(imagenes);
        return imagenes.stream()
                .map(imagen -> ImagenEjemploRespuesta.desdeEntidad(imagen, preferencias.getOrDefault(imagen.getId(), 0)))
                .toList();
    }

    public ArchivoImagen obtenerArchivoImagen(UUID id) {
        ImagenEjemploContenido imagen = obtenerImagen(id);
        return new ArchivoImagen(almacenImagenes.leer(imagen.getRutaArchivo()), imagen.getMediaType());
    }

    public ImagenEjemploRespuesta marcarMeGusta(UUID imagenId) {
        ImagenEjemploContenido imagen = obtenerImagen(imagenId);
        sumarPreferencia(contextoUsuarioActual.usuarioId(), imagenId);
        int contador = preferenciaRepositorio
                .findByUsuarioIdAndImagenEjemploId(contextoUsuarioActual.usuarioId(), imagenId)
                .map(ImagenEjemploPreferencia::getContador)
                .orElse(0);
        return ImagenEjemploRespuesta.desdeEntidad(imagen, contador);
    }

    public ImagenEjemploRespuesta quitarMeGusta(UUID imagenId) {
        ImagenEjemploContenido imagen = obtenerImagen(imagenId);
        preferenciaRepositorio.findByUsuarioIdAndImagenEjemploId(contextoUsuarioActual.usuarioId(), imagenId)
                .ifPresent(preferenciaRepositorio::delete);
        return ImagenEjemploRespuesta.desdeEntidad(imagen, 0);
    }

    private ImagenEjemploContenido obtenerImagen(UUID id) {
        return imagenRepositorio.findById(id)
                .orElseThrow(() -> new ImagenEjemploNoEncontradaExcepcion("No existe una imagen de ejemplo con id " + id));
    }

    /** Solo existe una fila de preferencia cuando hubo una señal positiva — nunca se persiste un "no me gusta". */
    private void sumarPreferencia(UUID usuarioId, UUID imagenId) {
        ImagenEjemploPreferencia preferencia = preferenciaRepositorio
                .findByUsuarioIdAndImagenEjemploId(usuarioId, imagenId)
                .orElseGet(() -> {
                    ImagenEjemploPreferencia nueva = new ImagenEjemploPreferencia();
                    nueva.setUsuarioId(usuarioId);
                    nueva.setImagenEjemploId(imagenId);
                    nueva.setContador(0);
                    return nueva;
                });
        preferencia.setContador(preferencia.getContador() + 1);
        preferenciaRepositorio.save(preferencia);
    }

    private Map<UUID, Integer> obtenerPreferenciasPropias(List<ImagenEjemploContenido> imagenes) {
        List<UUID> ids = imagenes.stream().map(ImagenEjemploContenido::getId).toList();
        if (ids.isEmpty()) {
            return Map.of();
        }
        return preferenciaRepositorio.findByUsuarioIdAndImagenEjemploIdIn(contextoUsuarioActual.usuarioId(), ids).stream()
                .collect(Collectors.toMap(ImagenEjemploPreferencia::getImagenEjemploId, ImagenEjemploPreferencia::getContador));
    }

    /**
     * Sincroniza la tabla contra la carpeta compartida en disco de este formato: un archivo
     * nuevo copiado a mano por el desarrollador crea su fila solo, y una fila cuyo archivo ya no
     * está (se borró o se movió) se da de baja sola — no hace falta ningún paso manual además de
     * copiar/borrar el archivo.
     */
    private void sincronizarDesdeDisco(String formato) {
        List<AlmacenImagenesEjemplo.ArchivoEnDisco> archivosEnDisco = almacenImagenes.listarArchivos(formato);
        Set<String> rutasEnDisco = archivosEnDisco.stream()
                .map(AlmacenImagenesEjemplo.ArchivoEnDisco::rutaRelativa)
                .collect(Collectors.toSet());

        List<ImagenEjemploContenido> existentes = imagenRepositorio.findByFormatoOrderByCreadoEnDesc(formato);
        Set<String> rutasEnBase = existentes.stream().map(ImagenEjemploContenido::getRutaArchivo).collect(Collectors.toSet());

        for (AlmacenImagenesEjemplo.ArchivoEnDisco archivo : archivosEnDisco) {
            if (!rutasEnBase.contains(archivo.rutaRelativa())) {
                ImagenEjemploContenido nueva = new ImagenEjemploContenido();
                nueva.setFormato(formato);
                nueva.setRutaArchivo(archivo.rutaRelativa());
                nueva.setMediaType(archivo.mediaType());
                imagenRepositorio.save(nueva);
            }
        }
        for (ImagenEjemploContenido existente : existentes) {
            if (!rutasEnDisco.contains(existente.getRutaArchivo())) {
                imagenRepositorio.delete(existente);
            }
        }
    }

    // --- Prompt desde un video de YouTube (CAMBIOS.md, 21/08/2026) ---

    public PromptYoutubeRespuesta generarPromptDesdeYoutube(String url) {
        String videoId = extractorYoutube.extraerIdVideo(url);
        ExtractorYoutube.ContenidoVideo contenido = extractorYoutube.obtenerContenido(videoId);

        boolean tieneTranscripcion = contenido.transcripcion() != null && !contenido.transcripcion().isBlank();
        String promptUsuario = tieneTranscripcion
                ? "Transcripción del video \"%s\":\n%s".formatted(
                        contenido.titulo(), recortar(contenido.transcripcion(), MAXIMO_CARACTERES_TRANSCRIPCION))
                : "Título del video: %s\nDescripción: %s".formatted(
                        contenido.titulo(), contenido.descripcion() == null ? "(sin descripción)" : contenido.descripcion());

        PromptGeneradoClaude resultado = anthropicCliente.generarJson(
                PROMPT_SISTEMA_YOUTUBE, promptUsuario, PromptGeneradoClaude.class);

        return new PromptYoutubeRespuesta(resultado.prompt(), tieneTranscripcion ? "transcripcion" : "metadata", contenido.titulo());
    }

    private static String recortar(String texto, int maximo) {
        return texto.length() <= maximo ? texto : texto.substring(0, maximo);
    }

    private PosteoGeneradoRespuesta generarParaFormato(String tema, String formato,
                                                         List<String> formatosSolicitados, String resumenPerfil) {
        CatalogoFormatos.FormatoInfo info = CatalogoFormatos.obtener(formato);
        List<EjemploContenido> ejemplosRelevantes = SelectorEjemplos.seleccionarRelevantes(
                ejemploRepositorio.findByFormatoDisponiblesParaUsuario(formato, contextoUsuarioActual.usuarioId()),
                tema, MAXIMO_EJEMPLOS_EN_PROMPT);

        sincronizarDesdeDisco(formato);
        List<ImagenEjemploContenido> imagenesDisponibles = imagenRepositorio.findByFormatoOrderByCreadoEnDesc(formato);
        Map<UUID, Integer> preferencias = obtenerPreferenciasPropias(imagenesDisponibles);
        List<ImagenEjemploContenido> imagenesRelevantes = SelectorImagenesEjemplo.seleccionarRelevantes(
                imagenesDisponibles, preferencias, MAXIMO_IMAGENES_EN_PROMPT);

        BorradorClaude borrador = generarBorrador(tema, info, ejemplosRelevantes, imagenesRelevantes, resumenPerfil, null);
        AutocriticaClaude critica = evaluarBorrador(borrador, info, resumenPerfil);

        boolean aprobadoEnPrimerIntento = critica.aprobado();
        if (!aprobadoEnPrimerIntento) {
            borrador = generarBorrador(tema, info, ejemplosRelevantes, imagenesRelevantes, resumenPerfil, critica.observaciones());
        }

        PosteoGenerado entidad = new PosteoGenerado();
        entidad.setUsuarioId(contextoUsuarioActual.usuarioId());
        entidad.setTema(tema);
        entidad.setFormatosSolicitados(formatosSolicitados);
        entidad.setFormato(formato);
        entidad.setContenidoGenerado(borrador.contenido());
        entidad.setGuiaVisualGenerada(borrador.guiaVisual());
        entidad.setPasoAutocritica(aprobadoEnPrimerIntento);
        entidad.setImagenesUsadas(imagenesRelevantes);

        return PosteoGeneradoRespuesta.desdeEntidad(posteoRepositorio.save(entidad));
    }

    private BorradorClaude generarBorrador(String tema, CatalogoFormatos.FormatoInfo info,
                                            List<EjemploContenido> ejemplos, List<ImagenEjemploContenido> imagenes,
                                            String resumenPerfil, String observacionesCorreccion) {
        String instruccionGuiaVisual = info.visual()
                ? "Además del copy, generá una guía visual concreta y accionable: qué imagen/plantilla usar, dónde va cada texto superpuesto, qué estructura tiene la pieza."
                : "Este formato es solo texto — no generes guía visual, dejá ese campo en null.";
        String schemaGuiaVisual = info.visual()
                ? "\"descripción concreta de la pieza gráfica\""
                : "null";
        String instruccionImagenes = imagenes.isEmpty() ? "" : INSTRUCCION_IMAGENES_EJEMPLO;

        String promptSistema = PROMPT_SISTEMA_GENERAR.formatted(
                info.etiqueta(), info.descripcion(), info.etiqueta(), instruccionGuiaVisual, instruccionImagenes,
                formatearEjemplos(ejemplos), resumenPerfil, schemaGuiaVisual);

        String bloqueCorreccion = observacionesCorreccion == null || observacionesCorreccion.isBlank()
                ? ""
                : "Corrección pedida sobre una versión anterior que no pasó la revisión de calidad: "
                        + observacionesCorreccion + "\nIncorporá esta corrección en la nueva versión.";
        String promptUsuario = PROMPT_USUARIO_GENERAR.formatted(tema, bloqueCorreccion);

        if (imagenes.isEmpty()) {
            return anthropicCliente.generarJson(promptSistema, promptUsuario, BorradorClaude.class);
        }
        List<ImagenAdjunta> adjuntos = imagenes.stream()
                .map(imagen -> new ImagenAdjunta(almacenImagenes.leer(imagen.getRutaArchivo()), imagen.getMediaType()))
                .toList();
        return anthropicCliente.generarJsonConImagenes(promptSistema, promptUsuario, adjuntos, BorradorClaude.class);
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
