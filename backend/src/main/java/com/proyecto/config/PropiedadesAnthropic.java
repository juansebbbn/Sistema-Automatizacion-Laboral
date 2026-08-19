package com.proyecto.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Configuración de la API de Anthropic (namespace "anthropic" de application.yml). */
@ConfigurationProperties(prefix = "anthropic")
public record PropiedadesAnthropic(String apiKey, String modelo, int maxTokens) {
}
