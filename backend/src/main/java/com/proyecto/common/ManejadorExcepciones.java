package com.proyecto.common;

import com.proyecto.auth.EmailYaRegistradoExcepcion;
import com.proyecto.claude.ClaudeNoConfiguradoExcepcion;
import com.proyecto.claude.RespuestaClaudeInvalidaExcepcion;
import com.proyecto.contenido.PosteoNoEncontradoExcepcion;
import com.proyecto.networking.ContactoNoEncontradoExcepcion;
import com.proyecto.ofertas.CandidaturaNoEncontradaExcepcion;
import com.proyecto.onboarding.PerfilInexistenteExcepcion;
import java.util.HashMap;
import java.util.Map;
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

    @ExceptionHandler(ContactoNoEncontradoExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarContactoNoEncontrado(ContactoNoEncontradoExcepcion excepcion) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", excepcion.getMessage()));
    }

    @ExceptionHandler(CandidaturaNoEncontradaExcepcion.class)
    public ResponseEntity<Map<String, String>> manejarCandidaturaNoEncontrada(CandidaturaNoEncontradaExcepcion excepcion) {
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
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "Claude devolvió una respuesta inesperada. Probá de nuevo."));
    }
}
