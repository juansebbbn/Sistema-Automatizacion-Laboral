package com.proyecto.ofertas.dto;

import java.util.List;

/** Forma del JSON que se le pide a Claude al generar keywords (SPEC.md sección 9.2) — ver KeywordServicio. */
public record KeywordClaude(List<Item> keywords) {

    public record Item(String keyword, String origen) {
    }
}
