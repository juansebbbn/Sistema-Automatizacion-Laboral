package com.proyecto.empresas.servicio;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.empresas.dto.ActualizarEmpresaSolicitud;
import com.proyecto.empresas.dto.ContactoEmpresaRespuesta;
import com.proyecto.empresas.dto.CrearContactoEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearInteraccionEmpresaSolicitud;
import com.proyecto.empresas.dto.DatosResearchEmpresa;
import com.proyecto.empresas.dto.EmpresaDetalleRespuesta;
import com.proyecto.empresas.dto.EmpresaRespuesta;
import com.proyecto.empresas.dto.InteraccionEmpresaRespuesta;
import com.proyecto.empresas.dto.NoticiaResearch;
import com.proyecto.empresas.dto.PaginaRespuesta;
import com.proyecto.empresas.excepcion.EmpresaNoEncontradaExcepcion;
import com.proyecto.empresas.modelo.ContactoEmpresa;
import com.proyecto.empresas.modelo.Empresa;
import com.proyecto.empresas.modelo.InteraccionEmpresa;
import com.proyecto.empresas.modelo.ResearchSnapshot;
import com.proyecto.empresas.repositorio.ContactoEmpresaRepository;
import com.proyecto.empresas.repositorio.EmpresaRepository;
import com.proyecto.empresas.repositorio.InteraccionEmpresaRepository;
import com.proyecto.empresas.repositorio.ResearchSnapshotRepository;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

/**
 * CRM básico del módulo "Empresas" — alta/edición/listado de empresas, contactos e interacciones.
 * El research con Claude vive aparte en {@link EmpresaResearchService}: este servicio solo
 * persiste lo que el usuario ya confirmó (principio del módulo — nunca se guarda research sin
 * paso de confirmación).
 */
@Service
public class EmpresaServicio {

    private static final Logger log = LoggerFactory.getLogger(EmpresaServicio.class);

    private final EmpresaRepository empresaRepositorio;
    private final ContactoEmpresaRepository contactoRepositorio;
    private final InteraccionEmpresaRepository interaccionRepositorio;
    private final ResearchSnapshotRepository researchSnapshotRepositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;
    private final ObjectMapper objectMapper;

    public EmpresaServicio(EmpresaRepository empresaRepositorio,
                            ContactoEmpresaRepository contactoRepositorio,
                            InteraccionEmpresaRepository interaccionRepositorio,
                            ResearchSnapshotRepository researchSnapshotRepositorio,
                            ContextoUsuarioActual contextoUsuarioActual,
                            ObjectMapper objectMapper) {
        this.empresaRepositorio = empresaRepositorio;
        this.contactoRepositorio = contactoRepositorio;
        this.interaccionRepositorio = interaccionRepositorio;
        this.researchSnapshotRepositorio = researchSnapshotRepositorio;
        this.contextoUsuarioActual = contextoUsuarioActual;
        this.objectMapper = objectMapper;
    }

    public EmpresaRespuesta crear(CrearEmpresaSolicitud solicitud) {
        UUID usuarioId = contextoUsuarioActual.usuarioId();

        Empresa empresa = new Empresa();
        empresa.setUsuarioId(usuarioId);
        aplicarCampos(empresa, solicitud.razonSocial(), solicitud.cuit(), solicitud.sitioWeb(),
                solicitud.rubro(), solicitud.tamanioEstimado(), solicitud.ubicacion(),
                solicitud.facturacionEstimada(), solicitud.empleadosEstimado(), solicitud.linkedinUrl());

        if (solicitud.researchSnapshotId() != null) {
            empresa.setFechaUltimoResearch(OffsetDateTime.now());
        }
        Empresa guardada = empresaRepositorio.save(empresa);

        // Linkea el snapshot "huérfano" (research disparado antes de que existiera esta empresa) para
        // que quede la trazabilidad histórica completa — ver el javadoc de ResearchSnapshot.
        if (solicitud.researchSnapshotId() != null) {
            researchSnapshotRepositorio.findByIdAndUsuarioId(solicitud.researchSnapshotId(), usuarioId)
                    .ifPresent(snapshot -> {
                        snapshot.setEmpresa(guardada);
                        researchSnapshotRepositorio.save(snapshot);
                    });
        }

        return EmpresaRespuesta.desdeEntidad(guardada);
    }

    public PaginaRespuesta<EmpresaRespuesta> listar(String busqueda, int pagina, int tamanio) {
        UUID usuarioId = contextoUsuarioActual.usuarioId();
        Pageable pageable = PageRequest.of(Math.max(pagina, 0), Math.min(Math.max(tamanio, 1), 100),
                Sort.by(Sort.Direction.DESC, "actualizadoEn"));

        var paginaEmpresas = (busqueda == null || busqueda.isBlank())
                ? empresaRepositorio.findAllByUsuarioId(usuarioId, pageable)
                : empresaRepositorio.findAllByUsuarioIdAndRazonSocialContainingIgnoreCase(usuarioId, busqueda, pageable);

        return PaginaRespuesta.desdePagina(paginaEmpresas.map(EmpresaRespuesta::desdeEntidad));
    }

    public EmpresaDetalleRespuesta obtener(UUID id) {
        Empresa empresa = obtenerEntidadOLanzar(id);
        List<ContactoEmpresaRespuesta> contactos = contactoRepositorio.findAllByEmpresaIdOrderByNombreAsc(id).stream()
                .map(ContactoEmpresaRespuesta::desdeEntidad)
                .toList();
        List<InteraccionEmpresaRespuesta> interacciones = interaccionRepositorio.findAllByEmpresaIdOrderByFechaDesc(id).stream()
                .map(InteraccionEmpresaRespuesta::desdeEntidad)
                .toList();
        List<NoticiaResearch> noticiasRecientes = noticiasDelUltimoResearch(id);
        return EmpresaDetalleRespuesta.desdeEntidad(empresa, contactos, interacciones, noticiasRecientes);
    }

    /** Noticias del research más reciente de esta empresa (vacío si nunca se investigó, o si no encontró ninguna). */
    private List<NoticiaResearch> noticiasDelUltimoResearch(UUID empresaId) {
        return researchSnapshotRepositorio.findAllByEmpresaIdOrderByFechaDesc(empresaId).stream()
                .findFirst()
                .map(snapshot -> {
                    try {
                        DatosResearchEmpresa datos = objectMapper.readValue(snapshot.getDatosJson(), DatosResearchEmpresa.class);
                        return datos.noticiasRecientes() != null ? datos.noticiasRecientes() : List.<NoticiaResearch>of();
                    } catch (JsonProcessingException excepcion) {
                        log.warn("No se pudo parsear datosJson del snapshot {} al armar el detalle de la empresa", snapshot.getId());
                        return List.<NoticiaResearch>of();
                    }
                })
                .orElse(List.of());
    }

    public EmpresaRespuesta actualizar(UUID id, ActualizarEmpresaSolicitud solicitud) {
        Empresa empresa = obtenerEntidadOLanzar(id);

        if (solicitud.razonSocial() != null) empresa.setRazonSocial(solicitud.razonSocial());
        if (solicitud.cuit() != null) empresa.setCuit(solicitud.cuit());
        if (solicitud.sitioWeb() != null) empresa.setSitioWeb(solicitud.sitioWeb());
        if (solicitud.rubro() != null) empresa.setRubro(solicitud.rubro());
        if (solicitud.tamanioEstimado() != null) empresa.setTamanioEstimado(solicitud.tamanioEstimado());
        if (solicitud.ubicacion() != null) empresa.setUbicacion(solicitud.ubicacion());
        if (solicitud.facturacionEstimada() != null) empresa.setFacturacionEstimada(solicitud.facturacionEstimada());
        if (solicitud.empleadosEstimado() != null) empresa.setEmpleadosEstimado(solicitud.empleadosEstimado());
        if (solicitud.linkedinUrl() != null) empresa.setLinkedinUrl(solicitud.linkedinUrl());

        return EmpresaRespuesta.desdeEntidad(empresaRepositorio.save(empresa));
    }

    public ContactoEmpresaRespuesta agregarContacto(UUID empresaId, CrearContactoEmpresaSolicitud solicitud) {
        Empresa empresa = obtenerEntidadOLanzar(empresaId);

        ContactoEmpresa contacto = new ContactoEmpresa();
        contacto.setEmpresa(empresa);
        contacto.setNombre(solicitud.nombre());
        contacto.setCargo(solicitud.cargo());
        contacto.setEmail(solicitud.email());
        contacto.setTelefono(solicitud.telefono());
        contacto.setLinkedinUrl(solicitud.linkedinUrl());

        return ContactoEmpresaRespuesta.desdeEntidad(contactoRepositorio.save(contacto));
    }

    public InteraccionEmpresaRespuesta agregarInteraccion(UUID empresaId, CrearInteraccionEmpresaSolicitud solicitud) {
        Empresa empresa = obtenerEntidadOLanzar(empresaId);

        InteraccionEmpresa interaccion = new InteraccionEmpresa();
        interaccion.setEmpresa(empresa);
        if (solicitud.contactoId() != null) {
            ContactoEmpresa contacto = contactoRepositorio.findById(solicitud.contactoId())
                    .filter(c -> c.getEmpresa().getId().equals(empresaId))
                    .orElseThrow(() -> new EmpresaNoEncontradaExcepcion(
                            "No existe un contacto con id " + solicitud.contactoId() + " en esta empresa."));
            interaccion.setContacto(contacto);
        }
        interaccion.setTipo(solicitud.tipo());
        if (solicitud.fecha() != null) interaccion.setFecha(solicitud.fecha());
        interaccion.setResponsable(valorODefecto(solicitud.responsable(), contextoUsuarioActual.usuarioActual().getEmail()));
        interaccion.setResumen(solicitud.resumen());
        interaccion.setProximoPaso(solicitud.proximoPaso());
        interaccion.setFechaProximoPaso(solicitud.fechaProximoPaso());

        return InteraccionEmpresaRespuesta.desdeEntidad(interaccionRepositorio.save(interaccion));
    }

    public List<InteraccionEmpresaRespuesta> listarInteracciones(UUID empresaId) {
        obtenerEntidadOLanzar(empresaId); // valida que la empresa sea del usuario actual antes de listar
        return interaccionRepositorio.findAllByEmpresaIdOrderByFechaDesc(empresaId).stream()
                .map(InteraccionEmpresaRespuesta::desdeEntidad)
                .toList();
    }

    Empresa obtenerEntidadOLanzar(UUID id) {
        return empresaRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new EmpresaNoEncontradaExcepcion("No existe una empresa con id " + id));
    }

    /** Refresca los campos de datos generales — reutilizado por research-confirmado y por edición manual. */
    private void aplicarCampos(Empresa empresa, String razonSocial, String cuit, String sitioWeb, String rubro,
                                String tamanioEstimado, String ubicacion, String facturacionEstimada,
                                String empleadosEstimado, String linkedinUrl) {
        empresa.setRazonSocial(razonSocial);
        empresa.setCuit(cuit);
        empresa.setSitioWeb(sitioWeb);
        empresa.setRubro(rubro);
        empresa.setTamanioEstimado(tamanioEstimado);
        empresa.setUbicacion(ubicacion);
        empresa.setFacturacionEstimada(facturacionEstimada);
        empresa.setEmpleadosEstimado(empleadosEstimado);
        empresa.setLinkedinUrl(linkedinUrl);
    }

    private static String valorODefecto(String valor, String porDefecto) {
        return (valor == null || valor.isBlank()) ? porDefecto : valor;
    }
}
