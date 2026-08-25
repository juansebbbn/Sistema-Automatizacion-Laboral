package com.proyecto.ofertas.dto;

import com.proyecto.ofertas.modelo.KeywordBusqueda;
import java.util.UUID;

public record KeywordRespuesta(UUID id, String keyword, String origen, boolean activa) {

    public static KeywordRespuesta desdeEntidad(KeywordBusqueda k) {
        return new KeywordRespuesta(k.getId(), k.getKeyword(), k.getOrigen(), k.isActiva());
    }
}
