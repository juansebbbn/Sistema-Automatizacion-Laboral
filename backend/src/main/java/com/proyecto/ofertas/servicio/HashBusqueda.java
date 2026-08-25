package com.proyecto.ofertas.servicio;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.List;

/**
 * Hash determinístico de (keywords activas + región + país) para deduplicar búsquedas repetidas
 * (documentacion/SPEC.md sección 9.4) — las keywords se ordenan antes de hashear para que el
 * mismo conjunto en distinto orden dé el mismo hash.
 */
final class HashBusqueda {

    private HashBusqueda() {
    }

    static String calcular(List<String> keywords, String region, String pais) {
        String base = keywords.stream().map(HashBusqueda::normalizar).sorted().reduce("", (a, b) -> a + "|" + b)
                + "::" + normalizar(region) + "::" + normalizar(pais);
        return sha256Hex(base);
    }

    private static String normalizar(String valor) {
        return valor == null ? "" : valor.toLowerCase().strip();
    }

    private static String sha256Hex(String texto) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException excepcion) {
            throw new IllegalStateException("SHA-256 no disponible en esta JVM.", excepcion);
        }
    }
}
