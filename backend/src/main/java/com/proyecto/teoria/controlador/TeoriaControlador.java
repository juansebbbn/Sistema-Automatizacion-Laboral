package com.proyecto.teoria.controlador;

import com.proyecto.teoria.dto.BibliografiaRespuesta;
import com.proyecto.teoria.dto.ConceptoTeoricoRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.proyecto.teoria.servicio.TeoriaServicio;

/** Página teórica (documentacion/SPEC.md sección 11) — contenido de solo lectura. */
@RestController
@RequestMapping("/api/teoria")
@Tag(name = "Teoría")
public class TeoriaControlador {

    private final TeoriaServicio servicio;

    public TeoriaControlador(TeoriaServicio servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/conceptos")
    public List<ConceptoTeoricoRespuesta> obtenerConceptos() {
        return servicio.obtenerConceptos();
    }

    @GetMapping("/bibliografia")
    public List<BibliografiaRespuesta> obtenerBibliografia() {
        return servicio.obtenerBibliografiaCompleta();
    }
}
