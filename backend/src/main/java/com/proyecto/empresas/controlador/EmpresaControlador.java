package com.proyecto.empresas.controlador;

import com.proyecto.empresas.dto.ActualizarEmpresaSolicitud;
import com.proyecto.empresas.dto.ContactoEmpresaRespuesta;
import com.proyecto.empresas.dto.CrearContactoEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearInteraccionEmpresaSolicitud;
import com.proyecto.empresas.dto.EmpresaDetalleRespuesta;
import com.proyecto.empresas.dto.EmpresaRespuesta;
import com.proyecto.empresas.dto.InteraccionEmpresaRespuesta;
import com.proyecto.empresas.dto.PaginaRespuesta;
import com.proyecto.empresas.dto.ResearchJobRespuesta;
import com.proyecto.empresas.dto.ResearchSolicitud;
import com.proyecto.empresas.servicio.EmpresaResearchService;
import com.proyecto.empresas.servicio.EmpresaServicio;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Módulo "Empresas": CRM básico (esta clase) + research con Claude (ver EmpresaResearchControlador). */
@RestController
@RequestMapping("/api/empresas")
@Tag(name = "Empresas")
public class EmpresaControlador {

    private final EmpresaServicio servicio;
    private final EmpresaResearchService researchServicio;

    public EmpresaControlador(EmpresaServicio servicio, EmpresaResearchService researchServicio) {
        this.servicio = servicio;
        this.researchServicio = researchServicio;
    }

    @PostMapping
    public EmpresaRespuesta crear(@Valid @RequestBody CrearEmpresaSolicitud solicitud) {
        return servicio.crear(solicitud);
    }

    /** Dispara el research asíncrono para una empresa nueva (todavía no guardada) — ver GET .../research/{jobId}. */
    @PostMapping("/research")
    public ResearchJobRespuesta iniciarResearch(@Valid @RequestBody ResearchSolicitud solicitud) {
        return researchServicio.iniciarResearch(solicitud);
    }

    @GetMapping("/research/{jobId}")
    public ResearchJobRespuesta estadoResearch(@PathVariable UUID jobId) {
        return researchServicio.obtenerEstado(jobId);
    }

    /** Refresca el research de una empresa que ya existe. */
    @PostMapping("/{id}/research")
    public ResearchJobRespuesta refrescarResearch(@PathVariable UUID id) {
        return researchServicio.iniciarResearchParaEmpresa(id);
    }

    @GetMapping
    public PaginaRespuesta<EmpresaRespuesta> listar(@RequestParam(required = false) String busqueda,
                                                      @RequestParam(defaultValue = "0") int pagina,
                                                      @RequestParam(defaultValue = "20") int tamanio) {
        return servicio.listar(busqueda, pagina, tamanio);
    }

    @GetMapping("/{id}")
    public EmpresaDetalleRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PutMapping("/{id}")
    public EmpresaRespuesta actualizar(@PathVariable UUID id, @RequestBody ActualizarEmpresaSolicitud solicitud) {
        return servicio.actualizar(id, solicitud);
    }

    @PostMapping("/{id}/contactos")
    public ContactoEmpresaRespuesta agregarContacto(@PathVariable UUID id,
                                                      @Valid @RequestBody CrearContactoEmpresaSolicitud solicitud) {
        return servicio.agregarContacto(id, solicitud);
    }

    @PostMapping("/{id}/interacciones")
    public InteraccionEmpresaRespuesta agregarInteraccion(@PathVariable UUID id,
                                                            @Valid @RequestBody CrearInteraccionEmpresaSolicitud solicitud) {
        return servicio.agregarInteraccion(id, solicitud);
    }

    @GetMapping("/{id}/interacciones")
    public List<InteraccionEmpresaRespuesta> listarInteracciones(@PathVariable UUID id) {
        return servicio.listarInteracciones(id);
    }
}
