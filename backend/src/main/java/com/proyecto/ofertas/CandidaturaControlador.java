package com.proyecto.ofertas;

import com.proyecto.ofertas.dto.ActualizarCandidaturaSolicitud;
import com.proyecto.ofertas.dto.CandidaturaRespuesta;
import com.proyecto.ofertas.dto.CrearCandidaturaSolicitud;
import com.proyecto.ofertas.dto.EventoCandidaturaRespuesta;
import com.proyecto.ofertas.dto.EventoCandidaturaSolicitud;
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

/** Tracker de candidaturas (documentacion/SPEC.md sección 9.7). */
@RestController
@RequestMapping("/api/candidaturas")
@Tag(name = "Candidaturas")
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

    @GetMapping("/{id}")
    public CandidaturaRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/{id}")
    public CandidaturaRespuesta actualizar(@PathVariable UUID id, @RequestBody ActualizarCandidaturaSolicitud solicitud) {
        return servicio.actualizar(id, solicitud);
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
