package com.proyecto.networking;

import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

/**
 * Score de alineación de un contacto contra el perfil de marca personal (documentacion/SPEC.md
 * sección 10.3). Separado de NetworkingServicio para poder testearlo sin tocar la base — es
 * lógica de negocio pura (no llama a Claude ni a ningún repositorio).
 */
final class CalculadoraScoreAlineacion {

    private static final Set<String> PALABRAS_CLAVE_RECLUTAMIENTO =
            Set.of("reclut", "recruit", "talent", "talento", "rrhh", "people", "hr");

    private CalculadoraScoreAlineacion() {
    }

    static int calcular(ContactoNetworking contacto, PerfilMarcaPersonalRespuesta perfil,
                         boolean tieneInteraccionPrevia, LocalDate hoy) {
        int score = 0;

        if (empresaCoincideConInteresDelPerfil(contacto.getEmpresaActual(), perfil.industriasInteres())) {
            score += 40;
        }
        if (posicionRelacionadaConRolORecutamiento(contacto.getPosicionActual(), perfil.rolBuscado())) {
            score += 30;
        }
        if (esTipoContactoDeAltoValor(contacto.getTipoContacto())) {
            score += 20;
        }
        if (tieneInteraccionPrevia || esConexionReciente(contacto.getPrimeraConexion(), hoy)) {
            score += 10;
        }

        return score;
    }

    /** Solo se usa al crear el contacto — no pisa una prioridad que el usuario ya haya elegido a mano. */
    static String sugerirNivelPrioridad(int score) {
        if (score >= 60) {
            return "alta";
        }
        if (score >= 30) {
            return "media";
        }
        return "baja";
    }

    private static boolean empresaCoincideConInteresDelPerfil(String empresaActual, List<String> industriasInteres) {
        if (empresaActual == null || empresaActual.isBlank() || industriasInteres == null) {
            return false;
        }
        String empresaNormalizada = empresaActual.toLowerCase();
        return industriasInteres.stream()
                .filter(interes -> interes != null && !interes.isBlank())
                .map(String::toLowerCase)
                .anyMatch(interes -> empresaNormalizada.contains(interes) || interes.contains(empresaNormalizada));
    }

    private static boolean posicionRelacionadaConRolORecutamiento(String posicionActual, String rolBuscado) {
        if (posicionActual == null || posicionActual.isBlank()) {
            return false;
        }
        String posicionNormalizada = posicionActual.toLowerCase();

        if (PALABRAS_CLAVE_RECLUTAMIENTO.stream().anyMatch(posicionNormalizada::contains)) {
            return true;
        }
        if (rolBuscado == null || rolBuscado.isBlank()) {
            return false;
        }
        return Arrays.stream(rolBuscado.toLowerCase().split("\\W+"))
                .filter(palabra -> palabra.length() > 2)
                .anyMatch(posicionNormalizada::contains);
    }

    private static boolean esTipoContactoDeAltoValor(String tipoContacto) {
        return "reclutador".equalsIgnoreCase(tipoContacto) || "empleado_empresa_objetivo".equalsIgnoreCase(tipoContacto);
    }

    private static boolean esConexionReciente(LocalDate primeraConexion, LocalDate hoy) {
        return primeraConexion != null && !primeraConexion.isBefore(hoy.minusMonths(6));
    }
}
