package com.proyecto.contenido.youtube;

/** No se pudo leer nada del video (ni transcripción ni metadata) — video privado/eliminado, o YouTube cambió su formato interno. */
public class ExtraccionYoutubeFallidaExcepcion extends RuntimeException {
    public ExtraccionYoutubeFallidaExcepcion(String mensaje) {
        super(mensaje);
    }
}
