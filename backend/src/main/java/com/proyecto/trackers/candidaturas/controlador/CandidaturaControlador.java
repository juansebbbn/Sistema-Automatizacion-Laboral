package com.proyecto.trackers.candidaturas.controlador;

import com.proyecto.trackers.candidaturas.dto.ActualizarCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.CandidaturaRespuesta;
import com.proyecto.trackers.candidaturas.dto.CrearCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.EventoCandidaturaRespuesta;
import com.proyecto.trackers.candidaturas.dto.EventoCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.ResumenCandidaturas;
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
import com.proyecto.trackers.candidaturas.servicio.CandidaturaServicio;

/** Tracker 2 — Candidaturas laborales (CAMBIOS.md, 20/08/2026). */
@RestController
@RequestMapping("/api/trackers/candidaturas")
@Tag(name = "Tracker de candidaturas")
public class CandidaturaControlador {

    private final CandidaturaServicio servicio;

    public CandidaturaControlador(CandidaturaServicio servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    public CandidaturaRespuesta crear(@Valid @RequestBody CrearCandidaturaSolicitud solicitud) {
        return servicio.crear(solicitud);
    }

    @GetMapping
    public List<CandidaturaRespuesta> listar() {
        return servicio.listar();
    }

    @GetMapping("/resumen")
    public ResumenCandidaturas resumen() {
        return servicio.resumen();
    }

    @GetMapping("/{id}")
    public CandidaturaRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/{id}")
    public CandidaturaRespuesta actualizar(@PathVariable UUID id, @RequestBody ActualizarCandidaturaSolicitud solicitud) {
        return servicio.actualizar(id, solicitud);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable UUID id) {
        servicio.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/eventos")
    public List<EventoCandidaturaRespuesta> obtenerEventos(@PathVariable UUID id) {
        return servicio.obtenerEventos(id);
    }

    @PostMapping("/{id}/eventos")
    public EventoCandidaturaRespuesta agregarEvento(@PathVariable UUID id,
                                                      @Valid @RequestBody EventoCandidaturaSolicitud solicitud) {
        return servicio.agregarEvento(id, solicitud);
    }
}
