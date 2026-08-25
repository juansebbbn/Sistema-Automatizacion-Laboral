package com.proyecto.onboarding.servicio;

import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.List;

/**
 * Arma el resumen en texto plano del perfil de marca personal que se inyecta en los prompts de
 * Claude (auditor, generador de contenido, y lo que siga). Se extrajo acá porque más de un
 * módulo necesita exactamente el mismo resumen — evita mantener dos versiones ligeramente
 * distintas del mismo texto.
 */
public final class ResumenPerfilTexto {

    private ResumenPerfilTexto() {
    }

    public static String construir(PerfilMarcaPersonalRespuesta perfil) {
        StringBuilder resumen = new StringBuilder();
        agregarSiPresente(resumen, "Objetivo", perfil.objetivoPrincipal());
        agregarSiPresente(resumen, "Rol buscado", perfil.rolBuscado());
        agregarSiPresente(resumen, "Tono deseado", perfil.tono());
        agregarSiPresente(resumen, "Descripción en una frase", perfil.descripcionUnaFrase());
        agregarSiPresente(resumen, "Diferenciador", perfil.diferenciador());
        agregarListaSiPresente(resumen, "3 palabras que lo describen", perfil.tresPalabras());
        agregarListaSiPresente(resumen, "Pilares de contenido", perfil.pilaresContenido());
        agregarSiPresente(resumen, "Logros destacados", perfil.logrosDestacados());
        agregarSiPresente(resumen, "Anécdota profesional", perfil.anecdotaProfesional());
        agregarListaSiPresente(resumen, "Valores no negociables", perfil.valoresNoNegociables());
        agregarSiPresente(resumen, "Línea roja (NUNCA sugerir/generar nada que la contradiga)", perfil.lineaRoja());
        return resumen.toString();
    }

    private static void agregarSiPresente(StringBuilder resumen, String etiqueta, String valor) {
        if (valor != null && !valor.isBlank()) {
            resumen.append("- ").append(etiqueta).append(": ").append(valor).append('\n');
        }
    }

    private static void agregarListaSiPresente(StringBuilder resumen, String etiqueta, List<String> valores) {
        if (valores != null && !valores.isEmpty()) {
            resumen.append("- ").append(etiqueta).append(": ").append(String.join(", ", valores)).append('\n');
        }
    }
}
