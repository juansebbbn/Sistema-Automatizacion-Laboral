package com.proyecto.trackers.contenido.controlador;

import com.proyecto.trackers.contenido.dto.ActualizarItemContenidoSolicitud;
import com.proyecto.trackers.contenido.dto.CrearItemContenidoSolicitud;
import com.proyecto.trackers.contenido.dto.ItemContenidoRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.proyecto.trackers.contenido.servicio.ItemContenidoServicio;

/** Tracker 3 — Contenido que posteamos (CAMBIOS.md, 20/08/2026). */
@RestController
@RequestMapping("/api/trackers/contenido")
@Tag(name = "Tracker de contenido")
public class ItemContenidoControlador {

    private final ItemContenidoServicio servicio;

    public ItemContenidoControlador(ItemContenidoServicio servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    public ItemContenidoRespuesta crear(@Valid @RequestBody CrearItemContenidoSolicitud solicitud) {
        return servicio.crear(solicitud);
    }

    @GetMapping
    public List<ItemContenidoRespuesta> listar() {
        return servicio.listar();
    }

    @GetMapping("/{id}")
    public ItemContenidoRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/{id}")
    public ItemContenidoRespuesta actualizar(@PathVariable UUID id, @RequestBody ActualizarItemContenidoSolicitud solicitud) {
        return servicio.actualizar(id, solicitud);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable UUID id) {
        servicio.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
