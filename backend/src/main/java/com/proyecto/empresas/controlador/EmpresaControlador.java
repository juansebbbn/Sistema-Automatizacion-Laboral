package com.proyecto.empresas.controlador;

import com.proyecto.empresas.dto.ActualizarEmpresaSolicitud;
import com.proyecto.empresas.dto.ContactoEmpresaRespuesta;
import com.proyecto.empresas.dto.CrearContactoEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearInteraccionEmpresaSolicitud;
import com.proyecto.empresas.dto.EmpresaDetalleRespuesta;
import com.proyecto.empresas.dto.EmpresaRespuesta;
import com.proyecto.empresas.dto.InteraccionEmpresaRespuesta;
import com.proyecto.empresas.dto.ProximoPasoEmpresaRespuesta;
import com.proyecto.empresas.servicio.EmpresaServicio;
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

/** Tracker "Empresas" — CRM liviano estilo Excel (CAMBIOS.md, 26/08/2026). */
@RestController
@RequestMapping("/api/empresas")
@Tag(name = "Empresas")
public class EmpresaControlador {

    private final EmpresaServicio servicio;

    public EmpresaControlador(EmpresaServicio servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    public EmpresaRespuesta crear(@Valid @RequestBody CrearEmpresaSolicitud solicitud) {
        return servicio.crear(solicitud);
    }

    @GetMapping
    public List<EmpresaRespuesta> listar() {
        return servicio.listar();
    }

    // Declarado antes de "/{id}" a propósito: alimenta la agenda combinada de "Seguimiento"
    // (CAMBIOS.md, 27/08/2026) y un path literal tiene que quedar claramente separado del
    // path variable de al lado para no confundir la lectura del archivo.
    @GetMapping("/proximos-pasos")
    public List<ProximoPasoEmpresaRespuesta> proximosPasos() {
        return servicio.listarProximosPasos();
    }

    @GetMapping("/{id}")
    public EmpresaDetalleRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/{id}")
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
