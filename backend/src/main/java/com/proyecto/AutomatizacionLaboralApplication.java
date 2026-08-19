package com.proyecto;

import com.proyecto.config.PropiedadesAnthropic;
import com.proyecto.config.PropiedadesApp;
import com.proyecto.config.PropiedadesFuentesOfertas;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

/**
 * Punto de entrada de la aplicación. Ver documentacion/SPEC.md para el alcance completo del sistema:
 * onboarding de marca personal, auditor de perfil, generador de contenido, dashboard de ofertas
 * y tracker de candidaturas, y networking — todo para un único usuario.
 */
@SpringBootApplication
@EnableConfigurationProperties({PropiedadesApp.class, PropiedadesAnthropic.class, PropiedadesFuentesOfertas.class})
public class AutomatizacionLaboralApplication {

    public static void main(String[] args) {
        SpringApplication.run(AutomatizacionLaboralApplication.class, args);
    }
}
