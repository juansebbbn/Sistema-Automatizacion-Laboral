package com.proyecto.trackers.candidaturas.dto;

/**
 * Resumen para el "vistazo rápido" pedido en CAMBIOS.md (20/08/2026): cuántas candidaturas están
 * activas ahora mismo y qué porcentaje avanzó más allá de "aplicado" (proxy de tasa de
 * respuesta/avance — no hay un evento explícito de "recibí respuesta" en el modelo, así que se
 * usa la etapa actual como señal).
 */
public record ResumenCandidaturas(int total, int activas, double tasaAvancePorcentaje) {
}
