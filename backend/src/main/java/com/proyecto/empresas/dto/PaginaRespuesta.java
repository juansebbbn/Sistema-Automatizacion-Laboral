package com.proyecto.empresas.dto;

import java.util.List;
import org.springframework.data.domain.Page;

/**
 * Envoltorio propio para respuestas paginadas (en vez de serializar Page<T> de Spring Data
 * directo) — así el contrato JSON con el frontend queda estable y explícito, sin depender de los
 * campos internos que Spring agrega a Page (pageable, sort, etc.).
 */
public record PaginaRespuesta<T>(List<T> contenido, int pagina, int tamanioPagina, long totalElementos, int totalPaginas) {

    public static <T> PaginaRespuesta<T> desdePagina(Page<T> pagina) {
        return new PaginaRespuesta<>(
                pagina.getContent(), pagina.getNumber(), pagina.getSize(),
                pagina.getTotalElements(), pagina.getTotalPages());
    }
}
