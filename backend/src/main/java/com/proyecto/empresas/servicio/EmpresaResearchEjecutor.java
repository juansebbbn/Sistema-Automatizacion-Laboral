package com.proyecto.empresas.servicio;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.claude.excepcion.ClaudeNoConfiguradoExcepcion;
import com.proyecto.claude.excepcion.RespuestaClaudeInvalidaExcepcion;
import com.proyecto.empresas.dto.DatosResearchEmpresa;
import com.proyecto.empresas.dto.FuenteConsultada;
import com.proyecto.empresas.dto.ResultadoResearchRespuesta;
import com.proyecto.empresas.modelo.ResearchSnapshot;
import com.proyecto.empresas.repositorio.EmpresaRepository;
import com.proyecto.empresas.repositorio.ResearchSnapshotRepository;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Ejecuta el research de una empresa con Claude en un thread aparte (POST /api/empresas/research
 * no puede bloquear al frontend mientras la búsqueda web tarda varios segundos — criterio de
 * aceptación del módulo "Empresas"). Bean separado de {@link EmpresaResearchService} a propósito:
 * @Async solo funciona a través del proxy de Spring, así que el método async no puede vivir en la
 * misma clase que lo invoca (auto-invocación se saltea el proxy y correría sincrónico).
 *
 * "usuarioId" se recibe como parámetro (no se resuelve acá con ContextoUsuarioActual) porque el
 * SecurityContext de la request no se propaga automáticamente al thread del executor de @Async —
 * EmpresaResearchService lo resuelve sincrónicamente ANTES de disparar este método.
 */
@Service
class EmpresaResearchEjecutor {

    private static final Logger log = LoggerFactory.getLogger(EmpresaResearchEjecutor.class);

    /** Tope de búsquedas por research — cota de costo/latencia razonable para una sola empresa. */
    private static final int MAX_BUSQUEDAS_WEB = 5;

    private static final String PROMPT_SISTEMA = """
            Sos un analista que investiga información pública sobre empresas usando búsqueda web, \
            para alimentar un CRM de networking laboral. Buscá en fuentes públicas (sitio oficial \
            de la empresa, su perfil de LinkedIn, noticias recientes, registros públicos) y \
            devolvé ÚNICAMENTE un JSON válido, sin texto antes ni después ni narración del \
            proceso de búsqueda, exactamente con este schema:

            {
              "razonSocial": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "rubro": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "tamanioEstimado": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "ubicacion": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "facturacionEstimada": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "empleadosEstimado": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "sitioWeb": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "linkedinUrl": {"valor": "string|null", "fuente": "string|null", "confianza": "alta|media|null"},
              "noticiasRecientes": [{"titulo": "string", "fecha": "string", "url": "string", "resumen": "string"}],
              "contactosSugeridos": [{"nombre": "string", "cargo": "string|null", "fuenteUrl": "string|null"}]
            }

            REGLA CRÍTICA — ANTI-ALUCINACIÓN, la regla más importante de esta tarea: si un dato NO \
            aparece explícitamente en las fuentes que consultaste, el "valor" de ese campo TIENE \
            QUE ser null. NUNCA estimes, calcules ni inventes un valor a partir de información \
            parcial, de conocimiento general de la industria, o de lo que "probablemente" sea — \
            es preferible dejar un campo en null a arriesgar un dato incorrecto. "fuente" es la \
            URL concreta de donde salió el dato (null si el valor es null). "confianza" es "alta" \
            solo si la fuente lo dice de forma explícita y reciente, "media" si es una inferencia \
            razonable pero no confirmada al 100% (igual con su fuente), y null si el valor es \
            null. "noticiasRecientes" y "contactosSugeridos" son listas vacías [] si no se \
            encontró nada — nunca inventadas.
            """;

    private final AnthropicCliente anthropicCliente;
    private final ResearchSnapshotRepository researchSnapshotRepositorio;
    private final EmpresaRepository empresaRepositorio;
    private final ResearchJobRegistro registro;
    private final ObjectMapper objectMapper;

    EmpresaResearchEjecutor(AnthropicCliente anthropicCliente, ResearchSnapshotRepository researchSnapshotRepositorio,
                             EmpresaRepository empresaRepositorio, ResearchJobRegistro registro,
                             ObjectMapper objectMapper) {
        this.anthropicCliente = anthropicCliente;
        this.researchSnapshotRepositorio = researchSnapshotRepositorio;
        this.empresaRepositorio = empresaRepositorio;
        this.registro = registro;
        this.objectMapper = objectMapper;
    }

    @Async
    void ejecutar(UUID jobId, UUID usuarioId, String nombreBuscado, String urlOpcional, UUID empresaIdOpcional) {
        try {
            String promptUsuario = "Empresa a investigar: " + nombreBuscado
                    + (urlOpcional != null && !urlOpcional.isBlank() ? "\nURL de referencia: " + urlOpcional : "");

            AnthropicCliente.ResultadoBusquedaWeb<DatosResearchEmpresa> resultado = anthropicCliente
                    .generarJsonConBusquedaWeb(PROMPT_SISTEMA, promptUsuario, MAX_BUSQUEDAS_WEB, DatosResearchEmpresa.class);

            ResearchSnapshot snapshot = new ResearchSnapshot();
            snapshot.setUsuarioId(usuarioId);
            snapshot.setNombreBuscado(nombreBuscado);
            snapshot.setDatosJson(objectMapper.writeValueAsString(resultado.datos()));
            snapshot.setFuentesConsultadas(objectMapper.writeValueAsString(resultado.fuentes()));

            if (empresaIdOpcional != null) {
                empresaRepositorio.findById(empresaIdOpcional).ifPresent(empresa -> {
                    snapshot.setEmpresa(empresa);
                    empresa.setFechaUltimoResearch(OffsetDateTime.now());
                    empresaRepositorio.save(empresa);
                });
            }
            ResearchSnapshot guardado = researchSnapshotRepositorio.save(snapshot);

            List<FuenteConsultada> fuentes = resultado.fuentes().stream()
                    .map(f -> new FuenteConsultada(f.url(), f.titulo()))
                    .toList();

            registro.completar(jobId, new ResultadoResearchRespuesta(guardado.getId(), resultado.datos(), fuentes));
        } catch (Exception excepcion) {
            log.warn("Research de empresa falló (job {}, empresa buscada '{}')", jobId, nombreBuscado, excepcion);
            registro.marcarError(jobId, mensajeError(excepcion));
        }
    }

    /** Mensaje de error claro para el frontend — nunca un estado "vacío" silencioso (criterio de aceptación del módulo). */
    private static String mensajeError(Exception excepcion) {
        if (excepcion instanceof ClaudeNoConfiguradoExcepcion) {
            return excepcion.getMessage();
        }
        if (excepcion instanceof RespuestaClaudeInvalidaExcepcion) {
            return "Claude no pudo completar el research (respuesta inesperada) — probá de nuevo.";
        }
        return "Ocurrió un error inesperado durante el research. Probá de nuevo.";
    }
}
