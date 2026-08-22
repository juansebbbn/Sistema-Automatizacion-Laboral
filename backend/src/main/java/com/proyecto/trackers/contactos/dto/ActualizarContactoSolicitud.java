package com.proyecto.trackers.contactos.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * Update parcial — cada campo null significa "no tocar" (incluye mover de etapa).
 *
 * urlLinkedin se agregó para la tabla estilo Excel del tracker (CAMBIOS.md, 22/08/2026) — antes
 * solo se podía setear al crear el contacto (a mano o vía import de CSV), sin forma de corregirlo
 * después. scoreAlineacion queda afuera a propósito: ContactoServicio lo recalcula solo en cada
 * actualizar()/agregarInteraccion(), así que un valor cargado a mano se pisaría en el próximo
 * request — se muestra en la tabla como columna de solo lectura, no editable.
 */
public record ActualizarContactoSolicitud(
        String nombre,
        String contexto,
        String empresa,
        String relacion,
        String etapa,
        LocalDate ultimoContacto,
        String proximaAccion,
        LocalDate proximaAccionFecha,
        String canalPreferido,
        String notas,
        List<String> tags,
        String urlLinkedin
) {
}
