package com.proyecto.ofertas.dto;

public record AnalisisOfertaRespuesta(
        int scoreCompatibilidad,
        String mensajeReclutador,
        String tipoContacto,
        String valorContacto,
        String recomendacionContacto
) {

    public static AnalisisOfertaRespuesta desde(AnalisisOfertaClaude c) {
        return new AnalisisOfertaRespuesta(c.scoreCompatibilidad(), c.mensajeReclutador(),
                c.tipoContacto(), c.valorContacto(), c.recomendacionContacto());
    }
}
