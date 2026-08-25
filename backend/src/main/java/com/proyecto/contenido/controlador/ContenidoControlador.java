package com.proyecto.contenido.controlador;

import com.proyecto.contenido.dto.ActualizarEstadoPosteoSolicitud;
import com.proyecto.contenido.dto.GenerarContenidoSolicitud;
import com.proyecto.contenido.dto.ImagenEjemploRespuesta;
import com.proyecto.contenido.dto.PosteoGeneradoRespuesta;
import com.proyecto.contenido.dto.PromptYoutubeRespuesta;
import com.proyecto.contenido.dto.PromptYoutubeSolicitud;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.proyecto.contenido.servicio.ContenidoServicio;
import com.proyecto.contenido.modelo.CatalogoFormatos;
import com.proyecto.contenido.modelo.ArchivoImagen;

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

    @PostMapping("/youtube/prompt")
    public PromptYoutubeRespuesta generarPromptDesdeYoutube(@Valid @RequestBody PromptYoutubeSolicitud solicitud) {
        return servicio.generarPromptDesdeYoutube(solicitud.url());
    }

    // Biblioteca de imágenes de ejemplo: carpeta compartida en disco curada por el desarrollador
    // (CAMBIOS.md, 21/08/2026) — sin upload desde la app, solo lectura + marcar preferencia.

    @GetMapping("/imagenes-ejemplo")
    public List<ImagenEjemploRespuesta> listarImagenesEjemplo(@RequestParam("formato") String formato) {
        return servicio.listarImagenesEjemplo(formato);
    }

    @GetMapping("/imagenes-ejemplo/{id}/archivo")
    public ResponseEntity<byte[]> obtenerArchivoImagen(@PathVariable UUID id) {
        ArchivoImagen archivo = servicio.obtenerArchivoImagen(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(archivo.mediaType())).body(archivo.datos());
    }

    @PostMapping("/imagenes-ejemplo/{id}/me-gusta")
    public ImagenEjemploRespuesta marcarMeGusta(@PathVariable UUID id) {
        return servicio.marcarMeGusta(id);
    }

    @DeleteMapping("/imagenes-ejemplo/{id}/me-gusta")
    public ImagenEjemploRespuesta quitarMeGusta(@PathVariable UUID id) {
        return servicio.quitarMeGusta(id);
    }
}
