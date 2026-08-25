package com.proyecto.auditor.controlador;

import com.proyecto.auditor.dto.AuditoriaRespuesta;
import com.proyecto.auditor.dto.AuditoriaSolicitud;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.proyecto.auditor.servicio.AuditorServicio;

/** Auditor de perfil multi-plataforma (documentacion/SPEC.md sección 7). */
@RestController
@RequestMapping("/api/auditor")
@Tag(name = "Auditor de perfil")
public class AuditorControlador {

    private final AuditorServicio servicio;

    public AuditorControlador(AuditorServicio servicio) {
        this.servicio = servicio;
    }

    @PostMapping("/perfil")
    public AuditoriaRespuesta auditar(@Valid @RequestBody AuditoriaSolicitud solicitud) {
        return servicio.auditar(solicitud);
    }

    @GetMapping("/perfil/historial")
    public List<AuditoriaRespuesta> obtenerHistorial(
            @RequestParam(required = false) String plataforma,
            @RequestParam(required = false) String campo) {
        if (plataforma != null && campo != null) {
            return servicio.obtenerHistorialDeCampo(plataforma, campo);
        }
        return servicio.obtenerHistorial();
    }
}
