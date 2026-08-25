package com.proyecto.contenido.servicio;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Carpeta compartida en disco de imágenes de ejemplo (CAMBIOS.md, 21/08/2026) — el desarrollador
 * cura las imágenes copiándolas a mano a {@code <directorioBase>/<formato>/<archivo>}, una
 * subcarpeta por cada valor de {@link com.proyecto.contenido.modelo.CatalogoFormatos}. No hay upload desde la app: este
 * servicio solo lee lo que ya está en disco (ver {@code ContenidoServicio.sincronizarDesdeDisco}).
 */
@Service
public class AlmacenImagenesEjemplo {

    private static final Map<String, String> MEDIA_TYPES_POR_EXTENSION = Map.of(
            ".png", "image/png",
            ".jpg", "image/jpeg",
            ".jpeg", "image/jpeg",
            ".webp", "image/webp",
            ".gif", "image/gif"
    );

    private final Path directorioBase;

    public AlmacenImagenesEjemplo(
            @Value("${contenido.imagenes-ejemplo.directorio:./storage/imagenes-ejemplo}") String directorio) {
        this.directorioBase = Path.of(directorio);
    }

    public record ArchivoEnDisco(String rutaRelativa, String mediaType) {
    }

    /** Lista los archivos de imagen reconocidos dentro de {@code <directorioBase>/<formato>/}, o vacío si la carpeta no existe todavía. */
    public List<ArchivoEnDisco> listarArchivos(String formato) {
        Path directorioFormato = directorioBase.resolve(formato);
        if (!Files.isDirectory(directorioFormato)) {
            return List.of();
        }
        try (Stream<Path> archivos = Files.list(directorioFormato)) {
            return archivos
                    .filter(Files::isRegularFile)
                    .sorted(Comparator.comparing(Path::getFileName))
                    .map(archivo -> {
                        String mediaType = MEDIA_TYPES_POR_EXTENSION.get(extensionDe(archivo.getFileName().toString()));
                        if (mediaType == null) {
                            return null;
                        }
                        return new ArchivoEnDisco(formato + "/" + archivo.getFileName(), mediaType);
                    })
                    .filter(java.util.Objects::nonNull)
                    .toList();
        } catch (IOException excepcion) {
            throw new UncheckedIOException("No se pudo leer la carpeta de imágenes de ejemplo del formato " + formato, excepcion);
        }
    }

    public byte[] leer(String rutaRelativa) {
        try {
            return Files.readAllBytes(directorioBase.resolve(rutaRelativa));
        } catch (IOException excepcion) {
            throw new UncheckedIOException("No se pudo leer la imagen.", excepcion);
        }
    }

    /** @return true si el archivo todavía existe en disco (para dar de baja filas huérfanas al sincronizar). */
    public boolean existe(String rutaRelativa) {
        return Files.isRegularFile(directorioBase.resolve(rutaRelativa));
    }

    private String extensionDe(String nombreArchivo) {
        int indicePunto = nombreArchivo.lastIndexOf('.');
        return indicePunto == -1 ? "" : nombreArchivo.substring(indicePunto).toLowerCase();
    }
}
