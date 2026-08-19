package com.proyecto.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * Documentación de la API vía springdoc-openapi (SPEC.md sección 3) — cualquier sesión nueva
 * de desarrollo puede abrir /swagger-ui.html y ver los endpoints disponibles sin releer todo el código.
 */
@Configuration
@OpenAPIDefinition(info = @Info(
        title = "API — Automatización de marca laboral y personal",
        version = "0.1.0",
        description = "Ver documentacion/SPEC.md en la raíz del repo para la especificación completa."
))
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT"
)
public class OpenApiConfig {
}
