package com.proyecto.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** API keys de las fuentes externas de ofertas (documentacion/SPEC.md sección 13). Cualquier campo vacío hace que esa fuente se salte con gracia (ver FuenteOfertas.estaDisponible()). */
@ConfigurationProperties(prefix = "fuentes-ofertas")
public record PropiedadesFuentesOfertas(
        String getonboardApiKey,
        String torreApiKey,
        String adzunaAppId,
        String adzunaAppKey,
        String joobleApiKey,
        String jsearchRapidapiKey
) {
}
