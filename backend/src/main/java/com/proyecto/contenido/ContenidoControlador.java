package com.proyecto.contenido;

import com.proyecto.contenido.dto.ActualizarEstadoPosteoSolicitud;
import com.proyecto.contenido.dto.GenerarContenidoSolicitud;
import com.proyecto.contenido.dto.PosteoGeneradoRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Generador de contenido (documentacion/SPEC.md sección 8). */
@RestController
@RequestMapping("/api/contenido")
@Tag(name = "Generador de contenido")
public class ContenidoControlador {

    private final ContenidoServicio servicio;

    public ContenidoControlador(ContenidoServicio servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/formatos")
    public List<CatalogoFormatos.FormatoInfo> obtenerFormatos() {
        return CatalogoFormatos.todos();
    }

    @PostMapping("/generar")
    public List<PosteoGeneradoRespuesta> generar(@Valid @RequestBody GenerarContenidoSolicitud solicitud) {
        return servicio.generar(solicitud);
    }

    @GetMapping("/historial")
    public List<PosteoGeneradoRespuesta> obtenerHistorial() {
        return servicio.obtenerHistorial();
    }

    @PatchMapping("/{id}/estado")
    public PosteoGeneradoRespuesta actualizarEstado(@PathVariable UUID id,
                                                      @Valid @RequestBody ActualizarEstadoPosteoSolicitud solicitud) {
        return servicio.actualizarEstado(id, solicitud.estado());
    }
}
