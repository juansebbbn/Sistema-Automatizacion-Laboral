package com.proyecto.common.excepcion;

import com.proyecto.auth.excepcion.EmailYaRegistradoExcepcion;
import com.proyecto.claude.excepcion.ClaudeNoConfiguradoExcepcion;
import com.proyecto.claude.excepcion.RespuestaClaudeInvalidaExcepcion;
import com.proyecto.contenido.excepcion.ImagenEjemploNoEncontradaExcepcion;
import com.proyecto.empresas.excepcion.EmpresaNoEncontradaExcepcion;
import com.proyecto.empresas.excepcion.ResearchJobNoEncontradoExcepcion;
import com.proyecto.contenido.excepcion.PosteoNoEncontradoExcepcion;
import com.proyecto.contenido.youtube.ExtraccionYoutubeFallidaExcepcion;
import com.proyecto.ofertas.excepcion.KeywordNoEncontradaExcepcion;
import com.proyecto.onboarding.excepcion.PerfilInexistenteExcepcion;
import com.proyecto.trackers.candidaturas.excepcion.CandidaturaNoEncontradaExcepcion;
import com.proyecto.trackers.contactos.excepcion.ContactoNoEncontradoExcepcion;
import com.proyecto.trackers.contenido.excepcion.ItemContenidoNoEncontradoExcepcion;
import java.util.HashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Traduce las excepciones de negocio a respuestas HTTP consistentes, en vez de dejar que cada
 * controller repita su propio try/catch. Se va a ir ampliando a medida que sumen módulos nuevos.
 */
@RestControllerAdvice
public class ManejadorExcepciones {

    private static final Logger log = LoggerFactory.getLogger(ManejadorExcepciones.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> manejarValidacion(MethodArgumentNotValidException excepcion) {
        Map<String, String> errores = new HashMap<>();
        excepcion.getBindingResult().getFieldErrors().forEach(error ->
                errores.put(error.getField(), error.getDefaultMessage()));
        return ResponseEntity.badRequest().body(errores);
    }

    @ExceptionHandler(PerfilInexistenteExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarPerfilInexistente(PerfilInexistenteExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> manejarEstadoInvalido(IllegalStateException excepcion) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> manejarArgumentoInvalido(IllegalArgumentException excepcion) {
        return ResponseEntity.badRequest().body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(PosteoNoEncontradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarPosteoNoEncontrado(PosteoNoEncontradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(ImagenEjemploNoEncontradaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarImagenEjemploNoEncontrada(ImagenEjemploNoEncontradaExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(ExtraccionYoutubeFallidaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarExtraccionYoutubeFallida(ExtraccionYoutubeFallidaExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(KeywordNoEncontradaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarKeywordNoEncontrada(KeywordNoEncontradaExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(ContactoNoEncontradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarContactoNoEncontrado(ContactoNoEncontradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(CandidaturaNoEncontradaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarCandidaturaNoEncontrada(CandidaturaNoEncontradaExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(ItemContenidoNoEncontradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarItemContenidoNoEncontrado(ItemContenidoNoEncontradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(EmpresaNoEncontradaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarEmpresaNoEncontrada(EmpresaNoEncontradaExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(ResearchJobNoEncontradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarResearchJobNoEncontrado(ResearchJobNoEncontradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(EmailYaRegistradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarEmailYaRegistrado(EmailYaRegistradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(ClaudeNoConfiguradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarClaudeNoConfigurado(ClaudeNoConfiguradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(RespuestaClaudeInvalidaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarRespuestaClaudeInvalida(RespuestaClaudeInvalidaExcepcion excepcion) {
        log.warn("Respuesta de Claude no procesable: {}", excepcion.getMessage(), excepcion.getCause());
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "Claude devolvió una respuesta inesperada. Probá de nuevo."));
    }

    /**
     * Red de seguridad final: cualquier excepción no contemplada arriba (p. ej. un NullPointerException
     * de un caso borde no previsto) queda logueada acá con su stack completo, y el cliente recibe un
     * 500 con JSON válido en vez de la página de error default de Spring — que rompía el
     * `response.json()` del frontend (CAMBIOS.md: reportado como "JSON.parse: unexpected end of data").
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> manejarErrorInesperado(Exception excepcion) {
        log.error("Error inesperado sin manejar específicamente", excepcion);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Ocurrió un error inesperado. Probá de nuevo."));
    }
}
