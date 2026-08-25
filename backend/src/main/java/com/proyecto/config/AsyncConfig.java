package com.proyecto.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Habilita @Async — lo usa EmpresaResearchEjecutor para que el research con Claude (búsqueda web,
 * puede tardar varios segundos) no bloquee el thread del request de POST /api/empresas/research.
 * Sin executor propio: Spring Boot ya provee un ThreadPoolTaskExecutor por default
 * ("applicationTaskExecutor") que @Async detecta y usa automáticamente al no haber ambigüedad.
 */
@Configuration
@EnableAsync
public class AsyncConfig {
}
