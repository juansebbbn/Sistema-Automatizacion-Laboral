package com.proyecto.ofertas.dto;

import com.proyecto.ofertas.modelo.OfertaCache;
import java.time.LocalDate;
import java.util.UUID;

/** fuente_interna NUNCA se expone acá (documentacion/SPEC.md sección 9.5). */
public record OfertaRespuesta(
        UUID id,
        String plataformaOrigen,
        String idExterno,
        String empresa,
        String puesto,
        String descripcion,
        String urlOferta,
        String pais,
        String region,
        String modalidad,
        String rangoSalarial,
        LocalDate fechaPublicacion,
        int scoreCompatibilidad
) {

    public static OfertaRespuesta desdeEntidad(OfertaCache oferta, int score) {
        return new OfertaRespuesta(
                oferta.getId(), oferta.getPlataformaOrigen(), oferta.getIdExterno(), oferta.getEmpresa(),
                oferta.getPuesto(), oferta.getDescripcion(), oferta.getUrlOferta(), oferta.getPais(),
                oferta.getRegion(), oferta.getModalidad(), oferta.getRangoSalarial(),
                oferta.getFechaPublicacion(), score);
    }
}
