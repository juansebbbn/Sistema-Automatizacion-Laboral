package com.proyecto.ofertas;

import com.proyecto.auth.ContextoUsuarioActual;
import com.proyecto.networking.ContactoNetworkingRepository;
import com.proyecto.ofertas.dto.ActualizarCandidaturaSolicitud;
import com.proyecto.ofertas.dto.CandidaturaRespuesta;
import com.proyecto.ofertas.dto.CrearCandidaturaSolicitud;
import com.proyecto.ofertas.dto.EventoCandidaturaRespuesta;
import com.proyecto.ofertas.dto.EventoCandidaturaSolicitud;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Tracker de candidaturas (documentacion/SPEC.md sección 9.7) — no depende de ninguna fuente
 * externa, solo del modelo de datos (por eso el roadmap lo marca como desarrollable en paralelo,
 * SPEC.md sección 12 paso 7).
 */
@Service
public class CandidaturaServicio {

    private final CandidaturaRepository candidaturaRepositorio;
    private final CandidaturaEventoRepository eventoRepositorio;
    private final ContactoNetworkingRepository contactoRepositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public CandidaturaServicio(CandidaturaRepository candidaturaRepositorio,
                                CandidaturaEventoRepository eventoRepositorio,
                                ContactoNetworkingRepository contactoRepositorio,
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
        candidatura.setPlataformaOrigen(solicitud.plataformaOrigen());
        candidatura.setUrlOferta(solicitud.urlOferta());
        candidatura.setModalidad(solicitud.modalidad());
        candidatura.setUbicacion(solicitud.ubicacion());
        candidatura.setPais(solicitud.pais());
        candidatura.setRegion(solicitud.region());
        candidatura.setRangoSalarial(solicitud.rangoSalarial());
        candidatura.setScoreCompatibilidad(solicitud.scoreCompatibilidad());
        candidatura.setTipoContacto(solicitud.tipoContacto());
        candidatura.setValorContacto(solicitud.valorContacto());
        candidatura.setRecomendacionContacto(solicitud.recomendacionContacto());

        return CandidaturaRespuesta.desdeEntidad(candidaturaRepositorio.save(candidatura));
    }

    public List<CandidaturaRespuesta> listar() {
        return candidaturaRepositorio.findAllByUsuarioIdOrderByFechaUltimaActualizacionDesc(contextoUsuarioActual.usuarioId()).stream()
                .map(CandidaturaRespuesta::desdeEntidad)
                .toList();
    }

    public CandidaturaRespuesta obtener(UUID id) {
        return CandidaturaRespuesta.desdeEntidad(obtenerEntidadOLanzar(id));
    }

    public CandidaturaRespuesta actualizar(UUID id, ActualizarCandidaturaSolicitud solicitud) {
        Candidatura candidatura = obtenerEntidadOLanzar(id);

        if (solicitud.estado() != null) candidatura.setEstado(solicitud.estado());
        if (solicitud.etapaActual() != null) candidatura.setEtapaActual(solicitud.etapaActual());
        if (solicitud.nivelInteres() != null) candidatura.setNivelInteres(solicitud.nivelInteres());
        if (solicitud.fechaPostulacion() != null) candidatura.setFechaPostulacion(solicitud.fechaPostulacion());
        if (solicitud.fechaProximoPaso() != null) candidatura.setFechaProximoPaso(solicitud.fechaProximoPaso());
        if (solicitud.mensajeEnviado() != null) candidatura.setMensajeEnviado(solicitud.mensajeEnviado());
        if (solicitud.cvVersion() != null) candidatura.setCvVersion(solicitud.cvVersion());
        if (solicitud.notas() != null) candidatura.setNotas(solicitud.notas());
        if (solicitud.contactoId() != null) {
            // findByIdAndUsuarioId, no findById: no se puede vincular una candidatura a un
            // contacto de otro usuario (IDOR) — si no es del usuario actual, queda sin vincular.
            candidatura.setContacto(contactoRepositorio
                    .findByIdAndUsuarioId(solicitud.contactoId(), contextoUsuarioActual.usuarioId())
                    .orElse(null));
        }

        return CandidaturaRespuesta.desdeEntidad(candidaturaRepositorio.save(candidatura));
    }

    public List<EventoCandidaturaRespuesta> obtenerEventos(UUID candidaturaId) {
        obtenerEntidadOLanzar(candidaturaId); // valida que la candidatura sea del usuario actual antes de listar
        return eventoRepositorio.findAllByCandidaturaIdOrderByFechaDesc(candidaturaId).stream()
                .map(EventoCandidaturaRespuesta::desdeEntidad)
                .toList();
    }

    public EventoCandidaturaRespuesta agregarEvento(UUID candidaturaId, EventoCandidaturaSolicitud solicitud) {
        Candidatura candidatura = obtenerEntidadOLanzar(candidaturaId);

        CandidaturaEvento evento = new CandidaturaEvento();
        evento.setCandidatura(candidatura);
        evento.setTipo(solicitud.tipo());
        evento.setFecha(solicitud.fecha() != null ? solicitud.fecha() : LocalDate.now());
        evento.setDetalle(solicitud.detalle());

        CandidaturaEvento guardado = eventoRepositorio.save(evento);
        candidaturaRepositorio.save(candidatura); // toca fecha_ultima_actualizacion vía @UpdateTimestamp

        return EventoCandidaturaRespuesta.desdeEntidad(guardado);
    }

    private Candidatura obtenerEntidadOLanzar(UUID id) {
        return candidaturaRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new CandidaturaNoEncontradaExcepcion("No existe una candidatura con id " + id));
    }
}
