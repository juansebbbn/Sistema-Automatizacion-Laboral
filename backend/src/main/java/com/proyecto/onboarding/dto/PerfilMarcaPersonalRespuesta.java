package com.proyecto.onboarding.dto;

import com.proyecto.onboarding.modelo.PerfilMarcaPersonal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/** Vista completa del perfil, para que el frontend precargue el wizard en cualquier bloque. */
public record PerfilMarcaPersonalRespuesta(
        UUID id,
        String objetivoPrincipal,
        String rolBuscado,
        List<String> industriasInteres,
        String modalidad,
        String ubicacion,
        List<String> paisesInteres,
        List<String> regionesInteres,
        String descripcionUnaFrase,
        List<String> pilaresContenido,
        String tono,
        String logrosDestacados,
        String lineaRoja,
        String diferenciador,
        String anecdotaProfesional,
        List<String> valoresNoNegociables,
        List<String> tresPalabras,
        String referenteProfesional,
        String interesPersonal,
        String primerTrabajoRelevante,
        String percepcionADesmentir,
        String certificacionesEstudios,
        Integer frecuenciaPosteoSemanal,
        List<String> formatosPreferidos,
        int bloquesCompletados,
        OffsetDateTime actualizadoEn
) {

    public static PerfilMarcaPersonalRespuesta desdeEntidad(PerfilMarcaPersonal perfil) {
        return new PerfilMarcaPersonalRespuesta(
                perfil.getId(),
                perfil.getObjetivoPrincipal(),
                perfil.getRolBuscado(),
                perfil.getIndustriasInteres(),
                perfil.getModalidad(),
                perfil.getUbicacion(),
                perfil.getPaisesInteres(),
                perfil.getRegionesInteres(),
                perfil.getDescripcionUnaFrase(),
                perfil.getPilaresContenido(),
                perfil.getTono(),
                perfil.getLogrosDestacados(),
                perfil.getLineaRoja(),
                perfil.getDiferenciador(),
                perfil.getAnecdotaProfesional(),
                perfil.getValoresNoNegociables(),
                perfil.getTresPalabras(),
                perfil.getReferenteProfesional(),
                perfil.getInteresPersonal(),
                perfil.getPrimerTrabajoRelevante(),
                perfil.getPercepcionADesmentir(),
                perfil.getCertificacionesEstudios(),
                perfil.getFrecuenciaPosteoSemanal(),
                perfil.getFormatosPreferidos(),
                perfil.getBloquesCompletados(),
                perfil.getActualizadoEn()
        );
    }
}
