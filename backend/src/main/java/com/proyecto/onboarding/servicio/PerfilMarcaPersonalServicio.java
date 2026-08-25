package com.proyecto.onboarding.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.onboarding.dto.Bloque1Request;
import com.proyecto.onboarding.dto.Bloque2Request;
import com.proyecto.onboarding.dto.Bloque3Request;
import com.proyecto.onboarding.dto.Bloque4Request;
import com.proyecto.onboarding.dto.Bloque5Request;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.Optional;
import org.springframework.stereotype.Service;
import com.proyecto.onboarding.repositorio.PerfilMarcaPersonalRepository;
import com.proyecto.onboarding.modelo.PerfilMarcaPersonal;
import com.proyecto.onboarding.excepcion.PerfilInexistenteExcepcion;

/**
 * Cada usuario tiene a lo sumo una fila de "perfil_marca_personal" (documentacion/SPEC.md
 * sección 6.4; CAMBIOS.md 19/08/2026 — multi-usuario). El bloque 1 la crea (tiene el único campo
 * NOT NULL, objetivo_principal); los bloques 2-5 solo la editan — si todavía no existe, es que el
 * usuario saltó el bloque 1, y eso se rechaza en vez de crear una fila a medio completar.
 *
 * bloques_completados guarda el bloque más alto ya guardado, no un contador que solo suma: así,
 * volver atrás a editar el bloque 2 después de haber completado los 5 no hace retroceder el
 * indicador de progreso (ver SPEC.md sección 6.3).
 *
 * Es el único punto donde otros módulos (auditor, contenido, networking, ofertas) obtienen el
 * perfil — al resolver el usuario acá adentro (ContextoUsuarioActual), esos módulos quedan
 * automáticamente scopeados por usuario sin tener que resolverlo cada uno por su cuenta.
 */
@Service
public class PerfilMarcaPersonalServicio {

    private final PerfilMarcaPersonalRepository repositorio;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public PerfilMarcaPersonalServicio(PerfilMarcaPersonalRepository repositorio,
                                        ContextoUsuarioActual contextoUsuarioActual) {
        this.repositorio = repositorio;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    public PerfilMarcaPersonalRespuesta obtener() {
        return PerfilMarcaPersonalRespuesta.desdeEntidad(obtenerEntidadOLanzar());
    }

    /**
     * Para módulos donde no tener onboarding completo no es un error bloqueante (ej. importar el
     * CSV de networking igual sirve sin perfil, solo que no se puede calcular el score todavía).
     */
    public Optional<PerfilMarcaPersonalRespuesta> obtenerSiExiste() {
        return repositorio.findByUsuarioId(contextoUsuarioActual.usuarioId())
                .map(PerfilMarcaPersonalRespuesta::desdeEntidad);
    }

    public PerfilMarcaPersonalRespuesta guardarBloque1(Bloque1Request datos) {
        PerfilMarcaPersonal perfil = repositorio.findByUsuarioId(contextoUsuarioActual.usuarioId())
                .orElseGet(() -> {
                    PerfilMarcaPersonal nuevo = new PerfilMarcaPersonal();
                    nuevo.setUsuarioId(contextoUsuarioActual.usuarioId());
                    return nuevo;
                });

        perfil.setObjetivoPrincipal(datos.objetivoPrincipal());
        perfil.setRolBuscado(datos.rolBuscado());
        perfil.setIndustriasInteres(datos.industriasInteres());
        perfil.setModalidad(datos.modalidad());
        perfil.setUbicacion(datos.ubicacion());
        perfil.setPaisesInteres(datos.paisesInteres());
        perfil.setRegionesInteres(datos.regionesInteres());

        return guardarConProgreso(perfil, 1);
    }

    public PerfilMarcaPersonalRespuesta guardarBloque2(Bloque2Request datos) {
        PerfilMarcaPersonal perfil = obtenerEntidadParaEditar(2);

        perfil.setDescripcionUnaFrase(datos.descripcionUnaFrase());
        perfil.setPilaresContenido(datos.pilaresContenido());
        perfil.setTono(datos.tono());
        perfil.setLogrosDestacados(datos.logrosDestacados());
        perfil.setLineaRoja(datos.lineaRoja());

        return guardarConProgreso(perfil, 2);
    }

    public PerfilMarcaPersonalRespuesta guardarBloque3(Bloque3Request datos) {
        PerfilMarcaPersonal perfil = obtenerEntidadParaEditar(3);

        perfil.setDiferenciador(datos.diferenciador());
        perfil.setAnecdotaProfesional(datos.anecdotaProfesional());
        perfil.setValoresNoNegociables(datos.valoresNoNegociables());
        perfil.setTresPalabras(datos.tresPalabras());
        perfil.setReferenteProfesional(datos.referenteProfesional());
        perfil.setInteresPersonal(datos.interesPersonal());

        return guardarConProgreso(perfil, 3);
    }

    public PerfilMarcaPersonalRespuesta guardarBloque4(Bloque4Request datos) {
        PerfilMarcaPersonal perfil = obtenerEntidadParaEditar(4);

        perfil.setPrimerTrabajoRelevante(datos.primerTrabajoRelevante());
        perfil.setPercepcionADesmentir(datos.percepcionADesmentir());
        perfil.setCertificacionesEstudios(datos.certificacionesEstudios());

        return guardarConProgreso(perfil, 4);
    }

    public PerfilMarcaPersonalRespuesta guardarBloque5(Bloque5Request datos) {
        PerfilMarcaPersonal perfil = obtenerEntidadParaEditar(5);

        perfil.setFrecuenciaPosteoSemanal(datos.frecuenciaPosteoSemanal());
        perfil.setFormatosPreferidos(datos.formatosPreferidos());

        return guardarConProgreso(perfil, 5);
    }

    private PerfilMarcaPersonalRespuesta guardarConProgreso(PerfilMarcaPersonal perfil, int bloque) {
        perfil.setBloquesCompletados(Math.max(perfil.getBloquesCompletados(), bloque));
        return PerfilMarcaPersonalRespuesta.desdeEntidad(repositorio.save(perfil));
    }

    private PerfilMarcaPersonal obtenerEntidadOLanzar() {
        return repositorio.findByUsuarioId(contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new PerfilInexistenteExcepcion(
                        "Todavía no se completó el bloque 1 del onboarding."));
    }

    private PerfilMarcaPersonal obtenerEntidadParaEditar(int bloque) {
        return repositorio.findByUsuarioId(contextoUsuarioActual.usuarioId())
                .orElseThrow(() -> new IllegalStateException(
                        "Completá el bloque 1 antes que el bloque " + bloque + "."));
    }
}
