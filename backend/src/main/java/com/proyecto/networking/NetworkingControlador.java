package com.proyecto.networking;

import com.proyecto.networking.dto.ActualizarContactoSolicitud;
import com.proyecto.networking.dto.ContactoRespuesta;
import com.proyecto.networking.dto.GuiaBusquedaSolicitud;
import com.proyecto.networking.dto.InteraccionRespuesta;
import com.proyecto.networking.dto.InteraccionSolicitud;
import com.proyecto.networking.dto.ResumenImportacion;
import com.proyecto.networking.dto.TextoGeneradoRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Tracker de networking (documentacion/SPEC.md sección 10). */
@RestController
@RequestMapping("/api/networking")
@Tag(name = "Networking")
public class NetworkingControlador {

    private final NetworkingServicio servicio;

    public NetworkingControlador(NetworkingServicio servicio) {
        this.servicio = servicio;
    }

    @PostMapping("/contactos/importar")
    public ResumenImportacion importar(@RequestParam("archivo") MultipartFile archivo) {
        try {
            return servicio.importarCsv(archivo.getInputStream());
        } catch (IOException excepcion) {
            throw new UncheckedIOException("No se pudo leer el archivo subido.", excepcion);
        }
    }

    @GetMapping("/contactos")
    public List<ContactoRespuesta> listar() {
        return servicio.listar();
    }

    @GetMapping("/contactos/{id}")
    public ContactoRespuesta obtener(@PathVariable UUID id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/contactos/{id}")
    public ContactoRespuesta actualizar(@PathVariable UUID id, @RequestBody ActualizarContactoSolicitud solicitud) {
        return servicio.actualizar(id, solicitud);
    }

    @GetMapping("/contactos/{id}/interacciones")
    public List<InteraccionRespuesta> obtenerInteracciones(@PathVariable UUID id) {
        return servicio.obtenerInteracciones(id);
    }

    @PostMapping("/contactos/{id}/interacciones")
    public InteraccionRespuesta agregarInteraccion(@PathVariable UUID id,
                                                     @Valid @RequestBody InteraccionSolicitud solicitud) {
        return servicio.agregarInteraccion(id, solicitud);
    }

    @PostMapping("/contactos/{id}/mensaje-reconexion")
    public TextoGeneradoRespuesta generarMensajeReconexion(@PathVariable UUID id) {
        return servicio.generarMensajeReconexion(id);
    }

    @PostMapping("/guia-busqueda")
    public TextoGeneradoRespuesta generarGuiaBusqueda(@Valid @RequestBody GuiaBusquedaSolicitud solicitud) {
        return servicio.generarGuiaBusqueda(solicitud);
    }
}
