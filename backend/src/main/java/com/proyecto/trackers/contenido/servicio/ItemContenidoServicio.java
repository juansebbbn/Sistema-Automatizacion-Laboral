package com.proyecto.trackers.contenido.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.trackers.contactos.repositorio.ContactoRepository;
import com.proyecto.trackers.contenido.dto.ActualizarItemContenidoSolicitud;
import com.proyecto.trackers.contenido.dto.CrearItemContenidoSolicitud;
import com.proyecto.trackers.contenido.dto.ItemContenidoRespuesta;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import com.proyecto.trackers.contenido.repositorio.ItemContenidoRepository;
import com.proyecto.trackers.contenido.modelo.ItemContenido;
import com.proyecto.trackers.contenido.excepcion.ItemContenidoNoEncontradoExcepcion;

/**
 * Tracker 3 — Contenido que posteamos (CAMBIOS.md, 20/08/2026). CRUD simple, sin IA — es el
 * calendario editorial de seguimiento de publicación, no el generador de contenido (que sigue
 * existiendo aparte, en com.proyecto.contenido).
 */
@Service
public class ItemContenidoServicio {

    private final ItemContenidoRepository repositorio;
    private final ContactoRepository contactoRepositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public ItemContenidoServicio(ItemContenidoRepository repositorio,
                                  ContactoRepository contactoRepositorio,
                                  ContextoUsuarioActual contextoUsuarioActual) {
        this.repositorio = repositorio;
        this.contactoRepositorio = contactoRepositorio;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public ItemContenidoRespuesta crear(CrearItemContenidoSolicitud solicitud) {
        ItemContenido item = new ItemContenido();
        item.setUsuarioId(contextoUsuarioActual.usuarioId());
        item.setTitulo(solicitud.titulo());
        item.setPlataforma(solicitud.plataforma());
        if (solicitud.estado() != null) item.setEstado(solicitud.estado());
        item.setFormato(solicitud.formato());
        item.setFechaProgramada(solicitud.fechaProgramada());
        item.setFechaPublicada(solicitud.fechaPublicada());
        item.setUrlPublicado(solicitud.urlPublicado());
        item.setNotasBorrador(solicitud.notasBorrador());
        if (solicitud.contactoId() != null) vincularContacto(item, solicitud.contactoId());

        return ItemContenidoRespuesta.desdeEntidad(repositorio.save(item));
    }

    public List<ItemContenidoRespuesta> listar() {
        return repositorio.findAllByUsuarioIdOrderByFechaProgramadaAsc(contextoUsuarioActual.usuarioId()).stream()
                .map(ItemContenidoRespuesta::desdeEntidad)
                .toList();
    }

    public ItemContenidoRespuesta obtener(UUID id) {
        return ItemContenidoRespuesta.desdeEntidad(obtenerEntidadOLanzar(id));
    }

    public ItemContenidoRespuesta actualizar(UUID id, ActualizarItemContenidoSolicitud solicitud) {
        ItemContenido item = obtenerEntidadOLanzar(id);

        if (solicitud.titulo() != null) item.setTitulo(solicitud.titulo());
        if (solicitud.plataforma() != null) item.setPlataforma(solicitud.plataforma());
        if (solicitud.estado() != null) item.setEstado(solicitud.estado());
        if (solicitud.formato() != null) item.setFormato(solicitud.formato());
        if (solicitud.fechaProgramada() != null) item.setFechaProgramada(solicitud.fechaProgramada());
        if (solicitud.fechaPublicada() != null) item.setFechaPublicada(solicitud.fechaPublicada());
        if (solicitud.urlPublicado() != null) item.setUrlPublicado(solicitud.urlPublicado());
        if (solicitud.notasBorrador() != null) item.setNotasBorrador(solicitud.notasBorrador());
        if (solicitud.contactoId() != null) vincularContacto(item, solicitud.contactoId());

        return ItemContenidoRespuesta.desdeEntidad(repositorio.save(item));
    }

    public void eliminar(UUID id) {
        repositorio.delete(obtenerEntidadOLanzar(id));
    }

    /** findByIdAndUsuarioId, no findById: no se puede vincular el ítem al contacto de otro usuario (IDOR). */
    private void vincularContacto(ItemContenido item, UUID contactoId) {
        item.setContacto(contactoRepositorio
                .findByIdAndUsuarioId(contactoId, contextoUsuarioActual.usuarioId())
                .orElse(null));
    }

    private ItemContenido obtenerEntidadOLanzar(UUID id) {
        return repositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new ItemContenidoNoEncontradoExcepcion("No existe un ítem de contenido con id " + id));
    }
}
