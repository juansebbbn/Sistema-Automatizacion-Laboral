package com.proyecto.trackers.contactos.servicio;

import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import com.proyecto.trackers.contactos.modelo.Contacto;

/**
 * Score de alineación de un contacto contra el perfil de marca personal (documentacion/SPEC.md
 * sección 10.3, adaptado al esquema nuevo del Tracker 1 — CAMBIOS.md 20/08/2026). Lógica de
 * negocio pura (no llama a Claude ni a ningún repositorio), separada para poder testearla sola.
 *
 * El esquema viejo tenía "posición actual" y "tipo de contacto" (reclutador/empleado de empresa
 * objetivo/colega/otro) como campos propios; el nuevo esquema los reemplaza por "contexto" (texto
 * libre de cómo se conocieron, que suele incluir el cargo cuando el contacto viene del CSV de
 * LinkedIn) y "relación" (ex_companero/referido/contacto_frio/mentor/otro). La fórmula se adapta
 * a esos dos campos en vez de inventar uno nuevo.
 */
final class CalculadoraScoreAlineacion {

    private static final Set<String> PALABRAS_CLAVE_RECLUTAMIENTO =
            Set.of("reclut", "recruit", "talent", "talento", "rrhh", "people", "hr");

    private CalculadoraScoreAlineacion() {
    }

    static int calcular(Contacto contacto, PerfilMarcaPersonalRespuesta perfil,
                         boolean tieneInteraccionPrevia, LocalDate hoy) {
        int score = 0;

        if (empresaCoincideConInteresDelPerfil(contacto.getEmpresa(), perfil.industriasInteres())) {
            score += 40;
        }
        if (contextoRelacionadoConRolORecutamiento(contacto.getContexto(), perfil.rolBuscado())) {
            score += 30;
        }
        if (esRelacionDeAltoValor(contacto.getRelacion())) {
            score += 20;
        }
        if (tieneInteraccionPrevia || esContactoReciente(contacto.getUltimoContacto(), hoy)) {
            score += 10;
        }

        return score;
    }

    private static boolean empresaCoincideConInteresDelPerfil(String empresa, List<String> industriasInteres) {
        if (empresa == null || empresa.isBlank() || industriasInteres == null) {
            return false;
        }
        String empresaNormalizada = empresa.toLowerCase();
        return industriasInteres.stream()
                .filter(interes -> interes != null && !interes.isBlank())
                .map(String::toLowerCase)
                .anyMatch(interes -> empresaNormalizada.contains(interes) || interes.contains(empresaNormalizada));
    }

    private static boolean contextoRelacionadoConRolORecutamiento(String contexto, String rolBuscado) {
        if (contexto == null || contexto.isBlank()) {
            return false;
        }
        String contextoNormalizado = contexto.toLowerCase();

        if (PALABRAS_CLAVE_RECLUTAMIENTO.stream().anyMatch(contextoNormalizado::contains)) {
            return true;
        }
        if (rolBuscado == null || rolBuscado.isBlank()) {
            return false;
        }
        return Arrays.stream(rolBuscado.toLowerCase().split("\\W+"))
                .filter(palabra -> palabra.length() > 2)
                .anyMatch(contextoNormalizado::contains);
    }

    private static boolean esRelacionDeAltoValor(String relacion) {
        return "mentor".equalsIgnoreCase(relacion) || "referido".equalsIgnoreCase(relacion);
    }

    private static boolean esContactoReciente(LocalDate ultimoContacto, LocalDate hoy) {
        return ultimoContacto != null && !ultimoContacto.isBefore(hoy.minusMonths(6));
    }
}
