package com.proyecto.empresas.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.empresas.dto.ActualizarEmpresaSolicitud;
import com.proyecto.empresas.dto.ContactoEmpresaRespuesta;
import com.proyecto.empresas.dto.CrearContactoEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearEmpresaSolicitud;
import com.proyecto.empresas.dto.CrearInteraccionEmpresaSolicitud;
import com.proyecto.empresas.dto.EmpresaDetalleRespuesta;
import com.proyecto.empresas.dto.EmpresaRespuesta;
import com.proyecto.empresas.dto.InteraccionEmpresaRespuesta;
import com.proyecto.empresas.dto.ProximoPasoEmpresaRespuesta;
import com.proyecto.empresas.excepcion.EmpresaNoEncontradaExcepcion;
import com.proyecto.empresas.modelo.ContactoEmpresa;
import com.proyecto.empresas.modelo.Empresa;
import com.proyecto.empresas.modelo.InteraccionEmpresa;
import com.proyecto.empresas.repositorio.ContactoEmpresaRepository;
import com.proyecto.empresas.repositorio.EmpresaRepository;
import com.proyecto.empresas.repositorio.InteraccionEmpresaRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Tracker "Empresas" — CRM liviano estilo Excel (CAMBIOS.md, 26/08/2026: simplificado, sin
 * research automático). Mismo criterio que ContactoServicio: alta/edición manual, sin paginación
 * (la tabla del frontend muestra todo, ordenado por nombre).
 */
@Service
public class EmpresaServicio {

    private final EmpresaRepository empresaRepositorio;
    private final ContactoEmpresaRepository contactoRepositorio;
    private final InteraccionEmpresaRepository interaccionRepositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public EmpresaServicio(EmpresaRepository empresaRepositorio,
                            ContactoEmpresaRepository contactoRepositorio,
                            InteraccionEmpresaRepository interaccionRepositorio,
                            ContextoUsuarioActual contextoUsuarioActual) {
        this.empresaRepositorio = empresaRepositorio;
        this.contactoRepositorio = contactoRepositorio;
        this.interaccionRepositorio = interaccionRepositorio;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public EmpresaRespuesta crear(CrearEmpresaSolicitud solicitud) {
        Empresa empresa = new Empresa();
        empresa.setUsuarioId(contextoUsuarioActual.usuarioId());
        aplicarCampos(empresa, solicitud.nombre(), solicitud.sitioWeb(), solicitud.rubro(),
                solicitud.tamanioEstimado(), solicitud.ubicacion(), solicitud.empleadosEstimado(),
                solicitud.linkedinUrl());

        return EmpresaRespuesta.desdeEntidad(empresaRepositorio.save(empresa));
    }

    public List<EmpresaRespuesta> listar() {
        return empresaRepositorio.findAllByUsuarioIdOrderByNombreAsc(contextoUsuarioActual.usuarioId()).stream()
                .map(EmpresaRespuesta::desdeEntidad)
                .toList();
    }

    public EmpresaDetalleRespuesta obtener(UUID id) {
        Empresa empresa = obtenerEntidadOLanzar(id);
        List<ContactoEmpresaRespuesta> contactos = contactoRepositorio.findAllByEmpresaIdOrderByNombreAsc(id).stream()
                .map(ContactoEmpresaRespuesta::desdeEntidad)
                .toList();
        List<InteraccionEmpresaRespuesta> interacciones = interaccionRepositorio.findAllByEmpresaIdOrderByFechaDesc(id).stream()
                .map(InteraccionEmpresaRespuesta::desdeEntidad)
                .toList();
        return EmpresaDetalleRespuesta.desdeEntidad(empresa, contactos, interacciones);
    }

    /** Cubre tanto la edición de un campo puntual (celda editable de la tabla) como el form completo de la ficha. */
    public EmpresaRespuesta actualizar(UUID id, ActualizarEmpresaSolicitud solicitud) {
        Empresa empresa = obtenerEntidadOLanzar(id);

        if (solicitud.nombre() != null) empresa.setNombre(solicitud.nombre());
        if (solicitud.sitioWeb() != null) empresa.setSitioWeb(solicitud.sitioWeb());
        if (solicitud.rubro() != null) empresa.setRubro(solicitud.rubro());
        if (solicitud.tamanioEstimado() != null) empresa.setTamanioEstimado(solicitud.tamanioEstimado());
        if (solicitud.ubicacion() != null) empresa.setUbicacion(solicitud.ubicacion());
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

    /** Alimenta la agenda combinada de "Seguimiento" (CAMBIOS.md, 27/08/2026) — ver InteraccionEmpresaRepository. */
    public List<ProximoPasoEmpresaRespuesta> listarProximosPasos() {
        return interaccionRepositorio
                .findAllByEmpresa_UsuarioIdAndFechaProximoPasoIsNotNullOrderByFechaProximoPasoAsc(
                        contextoUsuarioActual.usuarioId())
                .stream()
                .map(ProximoPasoEmpresaRespuesta::desdeEntidad)
                .toList();
    }

    Empresa obtenerEntidadOLanzar(UUID id) {
        return empresaRepositorio.findByIdAndUsuarioId(id, contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new EmpresaNoEncontradaExcepcion("No existe una empresa con id " + id));
    }

    private void aplicarCampos(Empresa empresa, String nombre, String sitioWeb, String rubro,
                                String tamanioEstimado, String ubicacion, String empleadosEstimado,
                                String linkedinUrl) {
        empresa.setNombre(nombre);
        empresa.setSitioWeb(sitioWeb);
        empresa.setRubro(rubro);
        empresa.setTamanioEstimado(tamanioEstimado);
        empresa.setUbicacion(ubicacion);
        empresa.setEmpleadosEstimado(empleadosEstimado);
        empresa.setLinkedinUrl(linkedinUrl);
    }

    private static String valorODefecto(String valor, String porDefecto) {
        return (valor == null || valor.isBlank()) ? porDefecto : valor;
    }
}
