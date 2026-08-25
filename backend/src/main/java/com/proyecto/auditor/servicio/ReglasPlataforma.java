package com.proyecto.auditor.servicio;

/**
 * Texto de reglas por plataforma que se inyecta en el prompt del auditor (documentacion/SPEC.md
 * sección 7.1). Para LinkedIn existe research real y detallado sobre qué campo pesa más
 * (RESEARCH.md sección 4: headline indexado 5x, skills con las primeras 3 más visibles, etc.);
 * para el resto de las plataformas no existe ese mismo nivel de detalle público, así que se usan
 * principios generales de perfil profesional completo — es una limitación real del research, no
 * del diseño (ver la "nota honesta" de SPEC.md sección 7.1).
 */
final class ReglasPlataforma {

    private ReglasPlataforma() {
    }

    private static final String REGLAS_LINKEDIN = """
            LinkedIn indexa los campos del perfil con pesos muy distintos entre sí, en este orden \
            de impacto (de mayor a menor):
            1. Headline: el campo individual más importante — se indexa con ~5x más peso que otros \
            campos en la búsqueda de reclutadores. Debe llevar rol + stack/especialidad + propuesta \
            de valor, no solo el cargo actual.
            2. Foto de perfil y banner: primera impresión visual, parte de la sección "introducción".
            3. About: tiene 2.600 caracteres disponibles pero solo los primeros 200-300 se ven antes \
            del botón "ver más" — esas primeras líneas son las que más importan. Estructura ideal: \
            gancho + rol actual, trayectoria, logros con evidencia, qué se busca, cierre con llamado \
            a la acción.
            4. Experiencia: logros medibles y cuantificables rankean mejor que una lista de tareas.
            5. Skills: hasta 100 posibles, pero las primeras 3 pesan mucho más en el ranking de \
            búsqueda; las validaciones (endorsements) también suman peso algorítmico.
            6. Featured: sección prominente que la mayoría deja vacía, desperdiciando espacio.
            7. Recomendaciones: prueba social, ideal apuntar a 5 o más.
            8. Actividad reciente: publicar/actualizar el perfil refresca la señal de recencia que \
            usa el algoritmo.
            """;

    private static final String REGLAS_GENERICAS = """
            No hay research público detallado sobre el peso específico de cada campo en esta \
            plataforma (a diferencia de LinkedIn). Evaluá con principios generales de un perfil \
            profesional completo y claro:
            - Foto profesional y clara.
            - Titular/resumen que comunique rol + propuesta de valor en pocas palabras.
            - Experiencia redactada con logros medibles, no solo tareas.
            - Skills/tags relevantes y específicos del rol buscado.
            - Portfolio/links a trabajo real cuando la plataforma lo permita.
            """;

    static String obtenerPara(String plataforma) {
        if ("linkedin".equalsIgnoreCase(plataforma)) {
            return REGLAS_LINKEDIN;
        }
        return REGLAS_GENERICAS;
    }
}
