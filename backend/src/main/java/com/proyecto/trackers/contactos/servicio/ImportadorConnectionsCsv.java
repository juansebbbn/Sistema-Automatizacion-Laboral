package com.proyecto.trackers.contactos.servicio;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.StringReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

/**
 * Parsea el Connections.csv que LinkedIn le manda por email al usuario cuando pide su copia de
 * datos (documentacion/RESEARCH.md sección 6.8) — nunca se genera ni se descarga automáticamente,
 * el usuario lo sube a mano (SPEC.md sección 3, principio rector).
 *
 * El archivo real de LinkedIn trae unas líneas de "Notes:" antes de la fila de encabezados
 * (First Name,Last Name,URL,Email Address,Company,Position,Connected On) — este parser las
 * saltea buscando la primera línea que empieza con "First Name".
 */
final class ImportadorConnectionsCsv {

    /** Fila ya parseada, antes de convertirla en entidad — separado para poder testear el parseo sin tocar la base. */
    record ContactoCsv(String nombre, String apellido, String empresa, String posicion,
                        String url, LocalDate conectadoEl) {
    }

    private static final List<DateTimeFormatter> FORMATOS_FECHA = List.of(
            DateTimeFormatter.ofPattern("d MMM yyyy", Locale.US),
            DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.US),
            DateTimeFormatter.ofPattern("dd-MMM-yy", Locale.US));

    private ImportadorConnectionsCsv() {
    }

    static List<ContactoCsv> parsear(InputStream contenido) {
        List<String> lineasDesdeEncabezado = leerLineasDesdeEncabezado(contenido);
        if (lineasDesdeEncabezado.isEmpty()) {
            return List.of();
        }

        List<ContactoCsv> contactos = new ArrayList<>();
        try (CSVParser parser = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .build()
                .parse(new StringReader(String.join("\n", lineasDesdeEncabezado)))) {
            for (CSVRecord fila : parser) {
                ContactoCsv contacto = mapearFila(fila);
                if (contacto != null) {
                    contactos.add(contacto);
                }
            }
        } catch (IOException excepcion) {
            throw new UncheckedIOException("No se pudo parsear el CSV de conexiones.", excepcion);
        }
        return contactos;
    }

    private static List<String> leerLineasDesdeEncabezado(InputStream contenido) {
        try (BufferedReader lector = new BufferedReader(new InputStreamReader(contenido, StandardCharsets.UTF_8))) {
            List<String> todasLasLineas = lector.lines().toList();
            int indiceEncabezado = -1;
            for (int i = 0; i < todasLasLineas.size(); i++) {
                if (todasLasLineas.get(i).strip().startsWith("First Name")) {
                    indiceEncabezado = i;
                    break;
                }
            }
            if (indiceEncabezado == -1) {
                return List.of();
            }
            return todasLasLineas.subList(indiceEncabezado, todasLasLineas.size());
        } catch (IOException excepcion) {
            throw new UncheckedIOException("No se pudo leer el CSV de conexiones.", excepcion);
        }
    }

    private static ContactoCsv mapearFila(CSVRecord fila) {
        String nombre = valorOVacio(fila, "First Name");
        if (nombre.isBlank()) {
            return null;
        }
        return new ContactoCsv(
                nombre,
                valorOVacio(fila, "Last Name"),
                valorOVacio(fila, "Company"),
                valorOVacio(fila, "Position"),
                valorOVacio(fila, "URL"),
                parsearFecha(valorOVacio(fila, "Connected On")));
    }

    private static String valorOVacio(CSVRecord fila, String columna) {
        return fila.isMapped(columna) ? fila.get(columna).strip() : "";
    }

    private static LocalDate parsearFecha(String texto) {
        if (texto.isBlank()) {
            return null;
        }
        for (DateTimeFormatter formato : FORMATOS_FECHA) {
            try {
                return LocalDate.parse(texto, formato);
            } catch (DateTimeParseException ignorado) {
                // se prueba el siguiente formato
            }
        }
        return null;
    }
}
