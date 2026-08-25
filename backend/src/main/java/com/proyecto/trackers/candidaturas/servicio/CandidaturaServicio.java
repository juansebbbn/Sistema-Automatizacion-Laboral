package com.proyecto.trackers.candidaturas.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.trackers.candidaturas.dto.ActualizarCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.CandidaturaRespuesta;
import com.proyecto.trackers.candidaturas.dto.CrearCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.EventoCandidaturaRespuesta;
import com.proyecto.trackers.candidaturas.dto.EventoCandidaturaSolicitud;
import com.proyecto.trackers.candidaturas.dto.ResumenCandidaturas;
import com.proyecto.trackers.contactos.repositorio.ContactoRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import com.proyecto.trackers.candidaturas.repositorio.CandidaturaRepository;
import com.proyecto.trackers.candidaturas.repositorio.EventoCandidaturaRepository;
import com.proyecto.trackers.candidaturas.modelo.Candidatura;
import com.proyecto.trackers.candidaturas.modelo.EventoCandidatura;
import com.proyecto.trackers.candidaturas.excepcion.CandidaturaNoEncontradaExcepcion;

/**
 * Tracker 2 — Candidaturas laborales (CAMBIOS.md, 20/08/2026; reemplaza a la vieja
 * CandidaturaServicio de com.proyecto.ofertas). No depende de ninguna fuente externa — el módulo
 * de Ofertas (búsqueda + análisis) sigue existiendo aparte y solo la usa como destino final de
 * "guardar como candidatura".
 */
@Service
public class CandidaturaServicio {

    private static final Set<String> ETAPAS_CERRADAS = Set.of("oferta", "rechazo");

    private final CandidaturaRepository candidaturaRepositorio;
    private final EventoCandidaturaRepository eventoRepositorio;
    private final ContactoRepository contactoRepositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public CandidaturaServicio(CandidaturaRepository candidaturaRepositorio,
                                EventoCandidaturaRepository eventoRepositorio,
                                ContactoRepository contactoRepositorio,
                                ContextoUsuarioActual contextoUsuarioActual) {
        this.candidaturaRepositorio = candidaturaRepositorio;
        this.eventoRepositorio = eventoRepositorio;
        this.contactoRepositorio = contactoRepositorio;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public CandidaturaRespuesta crear(CrearCandidaturaSolicitud solicitud) {
        Candidatura candidatura = new Candidatura();
        candidatura.setUsuarioId(contextoUsuarioActual.usuarioId());
        candidatura.setEmpresa(solicitud.empresa());
        candidatura.setPuesto(solicitud.puesto());
        candidatura.setFuente(solicitud.fuente());
        if (solicitud.etapa() != null) candidatura.setEtapa(solicitud.etapa());
        candidatura.setFechaAplicacion(solicitud.fechaAplicacion());
        candidatura.setProximaAccion(solicitud.proximaAccion());
        candidatura.setProximaAccionFecha(solicitud.proximaAccionFecha());
        candidatura.setSalarioRango(solicitud.salarioRango());
        candidatura.setUrlOferta(solicitud.urlOferta());
        candidatura.setNotas(solicitud.notas());
        candidatura.setScoreCompatibilidad(solicitud.scoreCompatibilidad());
        candidatura.setTipoContacto(solicitud.tipoContacto());
        candidatura.setValorContacto(solicitud.valorContacto());
        candidatura.setRecomendacionContacto(solicitud.recomendacionContacto());
        if (solicitud.contactoId() != null) {
            vincularContacto(candidatura, solicitud.contactoId());
        }

        return CandidaturaRespuesta.desdeEntidad(candidaturaRepositorio.save(candidatura));
    }

    public List<CandidaturaRespuesta> listar() {
        return candidaturaRepositorio.findAllByUsuarioIdOrderByActualizadoEnDesc(contextoUsuarioActual.usuarioId()).stream()
                .map(CandidaturaRespuesta::desdeEntidad)
                .toList();
    }

    /** "De un vistazo": cuántas candidaturas activas hay y qué porcentaje avanzó más allá de "aplicado". */
    public ResumenCandidaturas resumen() {
        List<Candidatura> candidaturas = candidaturaRepositorio.findAllByUsuarioIdOrderByActualizadoEnDesc(
                contextoUsuarioActual.usuarioId());
        int total = candidaturas.size();
        long activas = candidaturas.stream().filter(c -> !ETAPAS_CERRADAS.contains(c.getEtapa())).count();
        long avanzaron = candidaturas.stream().filter(c -> !"aplicado".equals(c.getEtapa())).count();
        double tasaAvance = total == 0 ? 0 : (avanzaron * 100.0) / total;
        return new ResumenCandidaturas(total, (int) activas, Math.round(tasaAvance * 10) / 10.0);
    }

    public CandidaturaRespuesta obtener(UUID id) {
        return CandidaturaRespuesta.desdeEntidad(obtenerEntidadOLanzar(id));
    }

    public CandidaturaRespuesta actualizar(UUID id, ActualizarCandidaturaSolicitud solicitud) {
        Candidatura candidatura = obtenerEntidadOLanzar(id);

        if (solicitud.empresa() != null) candidatura.setEmpresa(solicitud.empresa());
        if (solicitud.puesto() != null) candidatura.setPuesto(solicitud.puesto());
        if (solicitud.fuente() != null) candidatura.setFuente(solicitud.fuente());
        if (solicitud.etapa() != null) candidatura.setEtapa(solicitud.etapa());
        if (solicitud.fechaAplicacion() != null) candidatura.setFechaAplicacion(solicitud.fechaAplicacion());
        if (solicitud.proximaAccion() != null) candidatura.setProximaAccion(solicitud.proximaAccion());
        if (solicitud.proximaAccionFecha() != null) candidatura.setProximaAccionFecha(solicitud.proximaAccionFecha());
        if (solicitud.salarioRango() != null) candidatura.setSalarioRango(solicitud.salarioRango());
        if (solicitud.urlOferta() != null) candidatura.setUrlOferta(solicitud.urlOferta());
        if (solicitud.notas() != null) candidatura.setNotas(solicitud.notas());
        if (solicitud.contactoId() != null) vincularContacto(candidatura, solicitud.contactoId());
        if (solicitud.scoreCompatibilidad() != null) candidatura.setScoreCompatibilidad(solicitud.scoreCompatibilidad());
        if (solicitud.tipoContacto() != null) candidatura.setTipoContacto(solicitud.tipoContacto());
        if (solicitud.valorContacto() != null) candidatura.setValorContacto(solicitud.valorContacto());
        if (solicitud.recomendacionContacto() != null) candidatura.setRecomendacionContacto(solicitud.recomendacionContacto());

        return CandidaturaRespuesta.desdeEntidad(candidaturaRepositorio.save(candidatura));
    }

    public void eliminar(UUID id) {
        Candidatura candidatura = obtenerEntidadOLanzar(id);
        candidaturaRepositorio.delete(candidatura);
    }

    public List<EventoCandidaturaRespuesta> obtenerEventos(UUID candidaturaId) {
        obtenerEntidadOLanzar(candidaturaId); // valida que la candidatura sea del usuario actual antes de listar
        return eventoRepositorio.findAllByCandidaturaIdOrderByFechaDesc(candidaturaId).stream()
                .map(EventoCandidaturaRespuesta::desdeEntidad)
                .toList();
    }

    public EventoCandidaturaRespuesta agregarEvento(UUID candidaturaId, EventoCandidaturaSolicitud solicitud) {
        Candidatura candidatura = obtenerEntidadOLanzar(candidaturaId);

        EventoCandidatura evento = new EventoCandidatura();
        evento.setCandidatura(candidatura);
        evento.setTipo(solicitud.tipo());
        evento.setFecha(solicitud.fecha() != null ? solicitud.fecha() : LocalDate.now());
        evento.setDetalle(solicitud.detalle());

        EventoCandidatura guardado = eventoRepositorio.save(evento);
        candidaturaRepositorio.save(candidatura); // toca actualizado_en vía @UpdateTimestamp

        return EventoCandidaturaRespuesta.desdeEntidad(guardado);
    }

    /** findByIdAndUsuarioId, no findById: no se puede vincular una candidatura al contacto de otro usuario (IDOR). */
    private void vincularContacto(Candidatura candidatura, UUID contactoId) {
        candidatura.setContacto(contactoRepositorio
                .findByIdAndUsuarioId(contactoId, contextoUsuarioActual.usuarioId())
                .orElse(null));
    }

    private Candidatura obtenerEntidadOLanzar(UUID id) {
        return candidaturaRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new CandidaturaNoEncontradaExcepcion("No existe una candidatura con id " + id));
    }
}
