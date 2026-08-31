package com.proyecto.trackers.contactos.controlador;

import com.proyecto.trackers.contactos.dto.ActualizarContactoSolicitud;
import com.proyecto.trackers.contactos.dto.AnalisisPerfilRespuesta;
import com.proyecto.trackers.contactos.dto.AnalizarPerfilSolicitud;
import com.proyecto.trackers.contactos.dto.ContactoRespuesta;
import com.proyecto.trackers.contactos.dto.CrearContactoSolicitud;
import com.proyecto.trackers.contactos.dto.GuiaBusquedaSolicitud;
import com.proyecto.trackers.contactos.dto.InteraccionRespuesta;
import com.proyecto.trackers.contactos.dto.InteraccionSolicitud;
import com.proyecto.trackers.contactos.dto.ResumenImportacion;
import com.proyecto.trackers.contactos.dto.TextoGeneradoRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import com.proyecto.trackers.contactos.servicio.ContactoServicio;

/** Tracker 1 — Contactos (CAMBIOS.md, 20/08/2026). */
@RestController
@RequestMapping("/api/trackers/contactos")
@Tag(name = "Tracker de contactos")
public class ContactoControlador {

    private final ContactoServicio servicio;

    public ContactoControlador(ContactoServicio servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    public ContactoRespuesta crear(@Valid @RequestBody CrearContactoSolicitud solicitud) {
        return servicio.crear(solicitud);
    }

    @PostMapping("/importar")
    public ResumenImportacion importar(@RequestParam("archivo") MultipartFile archivo) {
        try {
            return servicio.importarCsv(archivo.getInputStream());
        } catch (IOException excepcion) {
            throw new UncheckedIOException("No se pudo leer el archivo subido.", excepcion);
        }
    }

    @GetMapping
    public List<ContactoRespuesta> listar() {
        return servicio.listar();
    }

    @GetMapping("/{id}")
    public ContactoRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/{id}")
    public ContactoRespuesta actualizar(@PathVariable UUID id, @RequestBody ActualizarContactoSolicitud solicitud) {
        return servicio.actualizar(id, solicitud);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable UUID id) {
        servicio.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/interacciones")
    public List<InteraccionRespuesta> obtenerInteracciones(@PathVariable UUID id) {
        return servicio.obtenerInteracciones(id);
    }

    @PostMapping("/{id}/interacciones")
    public InteraccionRespuesta agregarInteraccion(@PathVariable UUID id,
                                                     @Valid @RequestBody InteraccionSolicitud solicitud) {
        return servicio.agregarInteraccion(id, solicitud);
    }

    @PostMapping("/{id}/mensaje-reconexion")
    public TextoGeneradoRespuesta generarMensajeReconexion(@PathVariable UUID id) {
        return servicio.generarMensajeReconexion(id);
    }

    @PostMapping("/guia-busqueda")
    public TextoGeneradoRespuesta generarGuiaBusqueda(@Valid @RequestBody GuiaBusquedaSolicitud solicitud) {
        return servicio.generarGuiaBusqueda(solicitud);
    }

    @PostMapping("/analizar-perfil")
    public AnalisisPerfilRespuesta analizarPerfil(@Valid @RequestBody AnalizarPerfilSolicitud solicitud) {
        return servicio.analizarPerfil(solicitud);
    }
}
