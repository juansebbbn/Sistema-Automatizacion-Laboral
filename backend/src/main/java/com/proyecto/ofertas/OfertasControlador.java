package com.proyecto.ofertas;

import com.proyecto.ofertas.dto.AnalisisOfertaRespuesta;
import com.proyecto.ofertas.dto.AnalizarOfertaSolicitud;
import com.proyecto.ofertas.dto.KeywordRespuesta;
import com.proyecto.ofertas.dto.OfertaRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Dashboard de ofertas (documentacion/SPEC.md sección 9) — último módulo del roadmap. */
@RestController
@RequestMapping("/api/ofertas")
@Tag(name = "Ofertas")
public class OfertasControlador {

    private final BuscadorOfertasServicio buscadorServicio;
    private final AnalisisOfertaServicio analisisServicio;
    private final KeywordServicio keywordServicio;

    public OfertasControlador(BuscadorOfertasServicio buscadorServicio,
                               AnalisisOfertaServicio analisisServicio,
                               KeywordServicio keywordServicio) {
        this.buscadorServicio = buscadorServicio;
        this.analisisServicio = analisisServicio;
        this.keywordServicio = keywordServicio;
    }

    @GetMapping("/buscar")
    public List<OfertaRespuesta> buscar(@RequestParam(required = false) String region,
                                         @RequestParam(required = false) String pais,
                                         @RequestParam(required = false) String plataformaOrigen) {
        return buscadorServicio.buscar(region, pais, plataformaOrigen);
    }

    @PostMapping("/analizar")
    public AnalisisOfertaRespuesta analizar(@Valid @RequestBody AnalizarOfertaSolicitud solicitud) {
        return analisisServicio.analizar(solicitud);
    }

    @GetMapping("/keywords")
    public List<KeywordRespuesta> obtenerKeywords() {
        return keywordServicio.listar();
    }

    @PostMapping("/keywords/generar")
    public List<KeywordRespuesta> generarKeywords() {
        return keywordServicio.generarKeywordsIniciales();
    }
}
