package com.proyecto.auditor.servicio;

import com.proyecto.auditor.dto.AuditoriaRespuesta;
import com.proyecto.auditor.dto.AuditoriaSolicitud;
import com.proyecto.auditor.dto.EvaluacionClaude;
import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.servicio.ResumenPerfilTexto;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.List;
import org.springframework.stereotype.Service;
import com.proyecto.auditor.repositorio.AuditoriaPerfilRepository;
import com.proyecto.auditor.modelo.AuditoriaPerfil;

/**
 * Auditor de perfil multi-plataforma (documentacion/SPEC.md sección 7). El flujo completo vive
 * acá: arma el prompt combinando las reglas de la plataforma (ReglasPlataforma) y el perfil de
 * marca personal del onboarding, le pide a Claude una evaluación estructurada, y la persiste
 * como una fila nueva de historial — nunca pisa una auditoría anterior (sección 7.3).
 */
@Service
public class AuditorServicio {

    private static final String PROMPT_SISTEMA = """
            Sos un asistente experto en optimización de perfiles profesionales para búsqueda de \
            empleo. Evaluás UN campo puntual del perfil del usuario en una plataforma específica \
            y respondés ÚNICAMENTE con un objeto JSON válido (sin texto adicional antes o después, \
            sin bloque de código markdown), con exactamente esta forma:
            {"estado": "ok" o "ajuste_sugerido", "sugerencia": "texto listo para pegar en el campo \
            (null si estado es ok)", "comentario": "1 a 3 frases en español explicando la evaluación"}

            Reglas de la plataforma "%s":
            %s

            Perfil de marca personal del usuario (usalo para que cualquier sugerencia sea coherente \
            con su tono, objetivo y voz — nunca sugieras un texto que contradiga su línea roja):
            %s
            """;

    private static final String PROMPT_USUARIO = """
            Campo a evaluar: %s

            Contenido actual pegado por el usuario:
            \"\"\"
            %s
            \"\"\"

            Evaluá este campo según las reglas de la plataforma y el perfil de marca personal. Si \
            ya está bien, estado="ok" y sugerencia=null. Si conviene ajustarlo, estado="ajuste_sugerido" \
            y sugerencia con el texto de reemplazo listo para pegar, en español y en el tono del perfil.
            """;

    private final AuditoriaPerfilRepository repositorio;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public AuditorServicio(AuditoriaPerfilRepository repositorio,
                            PerfilMarcaPersonalServicio perfilServicio,
                            AnthropicCliente anthropicCliente,
                            ContextoUsuarioActual contextoUsuarioActual) {
        this.repositorio = repositorio;
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public AuditoriaRespuesta auditar(AuditoriaSolicitud solicitud) {
        // Si no hay perfil (PerfilInexistenteExcepcion, mapeada a 404), no seguimos: el sistema
        // no puede evaluar "coherencia con la marca personal" sin que exista esa marca personal.
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptSistema = PROMPT_SISTEMA.formatted(
                solicitud.plataforma(),
                ReglasPlataforma.obtenerPara(solicitud.plataforma()),
                ResumenPerfilTexto.construir(perfil));
        String promptUsuario = PROMPT_USUARIO.formatted(
                solicitud.campo(),
                solicitud.contenidoActual() == null ? "(vacío)" : solicitud.contenidoActual());

        EvaluacionClaude evaluacion = anthropicCliente.generarJson(promptSistema, promptUsuario, EvaluacionClaude.class);

        AuditoriaPerfil auditoria = new AuditoriaPerfil();
        auditoria.setUsuarioId(contextoUsuarioActual.usuarioId());
        auditoria.setPlataforma(solicitud.plataforma());
        auditoria.setCampo(solicitud.campo());
        auditoria.setContenidoActual(solicitud.contenidoActual());
        auditoria.setEstado(evaluacion.estado());
        auditoria.setSugerencia(evaluacion.sugerencia());
        auditoria.setComentario(evaluacion.comentario());

        return AuditoriaRespuesta.desdeEntidad(repositorio.save(auditoria));
    }

    public List<AuditoriaRespuesta> obtenerHistorial() {
        return repositorio.findAllByUsuarioIdOrderByFechaAuditoriaDesc(contextoUsuarioActual.usuarioId()).stream()
                .map(AuditoriaRespuesta::desdeEntidad)
                .toList();
    }

    public List<AuditoriaRespuesta> obtenerHistorialDeCampo(String plataforma, String campo) {
        return repositorio.findAllByUsuarioIdAndPlataformaAndCampoOrderByFechaAuditoriaDesc(
                        contextoUsuarioActual.usuarioId(), plataforma, campo).stream()
                .map(AuditoriaRespuesta::desdeEntidad)
                .toList();
    }

}
