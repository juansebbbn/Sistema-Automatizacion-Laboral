package com.proyecto.empresas.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.empresas.dto.EstadoResearchJob;
import com.proyecto.empresas.dto.ResearchJobRespuesta;
import com.proyecto.empresas.dto.ResearchSolicitud;
import com.proyecto.empresas.excepcion.EmpresaNoEncontradaExcepcion;
import com.proyecto.empresas.modelo.Empresa;
import com.proyecto.empresas.repositorio.EmpresaRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Orquesta el research asíncrono: resuelve todo lo que necesita el request actual (usuario
 * autenticado, y — para el refresco de una empresa existente — que esa empresa exista y sea del
 * usuario) de forma SÍNCRONA acá, y recién ahí dispara {@link EmpresaResearchEjecutor#ejecutar}
 * (el método @Async real) pasándole esos datos ya resueltos. Nunca guarda nada en Empresa
 * directamente — eso lo hace {@link EmpresaServicio#crear} cuando el usuario confirma.
 */
@Service
public class EmpresaResearchService {

    private final EmpresaResearchEjecutor ejecutor;
    private final ResearchJobRegistro registro;
    private final EmpresaRepository empresaRepositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public EmpresaResearchService(EmpresaResearchEjecutor ejecutor, ResearchJobRegistro registro,
                                   EmpresaRepository empresaRepositorio, ContextoUsuarioActual contextoUsuarioActual) {
        this.ejecutor = ejecutor;
        this.registro = registro;
        this.empresaRepositorio = empresaRepositorio;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public ResearchJobRespuesta iniciarResearch(ResearchSolicitud solicitud) {
        UUID usuarioId = contextoUsuarioActual.usuarioId();
        UUID jobId = registro.crear(usuarioId);
        ejecutor.ejecutar(jobId, usuarioId, solicitud.nombreEmpresa(), solicitud.urlOpcional(), null);
        return new ResearchJobRespuesta(jobId, EstadoResearchJob.PENDING, null, null);
    }

    /** Refresco de research sobre una empresa ya guardada — POST /api/empresas/{id}/research. */
    public ResearchJobRespuesta iniciarResearchParaEmpresa(UUID empresaId) {
        UUID usuarioId = contextoUsuarioActual.usuarioId();
        Empresa empresa = empresaRepositorio.findByIdAndUsuarioId(empresaId, usuarioId)
                .orElseThrow(() -> new EmpresaNoEncontradaExcepcion("No existe una empresa con id " + empresaId));

        UUID jobId = registro.crear(usuarioId);
        ejecutor.ejecutar(jobId, usuarioId, empresa.getRazonSocial(), empresa.getSitioWeb(), empresaId);
        return new ResearchJobRespuesta(jobId, EstadoResearchJob.PENDING, null, null);
    }

    public ResearchJobRespuesta obtenerEstado(UUID jobId) {
        ResearchJobEstado estado = registro.obtener(jobId, contextoUsuarioActual.usuarioId());
        return new ResearchJobRespuesta(jobId, estado.estado(), estado.resultado(), estado.error());
    }
}
