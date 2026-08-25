package com.proyecto.onboarding.controlador;

import com.proyecto.onboarding.dto.Bloque1Request;
import com.proyecto.onboarding.dto.Bloque2Request;
import com.proyecto.onboarding.dto.Bloque3Request;
import com.proyecto.onboarding.dto.Bloque4Request;
import com.proyecto.onboarding.dto.Bloque5Request;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;

/**
 * Wizard de onboarding de marca personal (documentacion/SPEC.md sección 6). Cada bloque se
 * guarda con su propio PUT para que el frontend pueda persistir el avance bloque a bloque, en
 * vez de perder todo si el usuario cierra la pestaña a mitad del cuestionario.
 */
@RestController
@RequestMapping("/api/onboarding")
@Tag(name = "Onboarding")
public class PerfilMarcaPersonalControlador {

    private final PerfilMarcaPersonalServicio servicio;

    public PerfilMarcaPersonalControlador(PerfilMarcaPersonalServicio servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/perfil")
    public PerfilMarcaPersonalRespuesta obtenerPerfil() {
        return servicio.obtener();
    }

    @PutMapping("/perfil/bloque/1")
    public PerfilMarcaPersonalRespuesta guardarBloque1(@Valid @RequestBody Bloque1Request datos) {
        return servicio.guardarBloque1(datos);
    }

    @PutMapping("/perfil/bloque/2")
    public PerfilMarcaPersonalRespuesta guardarBloque2(@Valid @RequestBody Bloque2Request datos) {
        return servicio.guardarBloque2(datos);
    }

    @PutMapping("/perfil/bloque/3")
    public PerfilMarcaPersonalRespuesta guardarBloque3(@Valid @RequestBody Bloque3Request datos) {
        return servicio.guardarBloque3(datos);
    }

    @PutMapping("/perfil/bloque/4")
    public PerfilMarcaPersonalRespuesta guardarBloque4(@Valid @RequestBody Bloque4Request datos) {
        return servicio.guardarBloque4(datos);
    }

    @PutMapping("/perfil/bloque/5")
    public PerfilMarcaPersonalRespuesta guardarBloque5(@Valid @RequestBody Bloque5Request datos) {
        return servicio.guardarBloque5(datos);
    }
}
