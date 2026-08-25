package com.proyecto.ofertas.servicio;

import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.ofertas.dto.OfertaRespuesta;
import com.proyecto.ofertas.fuentes.FuenteOfertas;
import com.proyecto.ofertas.fuentes.OfertaExterna;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import com.proyecto.ofertas.repositorio.OfertaCacheRepository;
import com.proyecto.ofertas.repositorio.KeywordBusquedaRepository;
import com.proyecto.ofertas.repositorio.KeywordRendimientoRepository;
import com.proyecto.ofertas.modelo.KeywordBusqueda;
import com.proyecto.ofertas.modelo.OfertaCache;
import com.proyecto.ofertas.modelo.KeywordRendimiento;

/**
 * Orquesta la búsqueda de ofertas (documentacion/SPEC.md sección 9.4): cachea por hash de
 * (keywords activas + región/país), lanza las fuentes prioritarias en paralelo con WebClient, y
 * solo recurre a las fuentes secundarias (con cupo limitado) si no alcanzaron resultados
 * relevantes. El controller sigue siendo Spring MVC clásico (SPEC.md sección 3) — el `block()`
 * al final del fan-out reactivo es la frontera entre los dos mundos, no hace falta que todo el
 * stack HTTP sea reactivo para cumplir "WebClient en paralelo".
 */
@Service
public class BuscadorOfertasServicio {

    private static final Duration VENTANA_CACHE = Duration.ofHours(24);
    private static final Duration TIMEOUT_POR_FUENTE = Duration.ofSeconds(10);
    private static final int UMBRAL_MINIMO_RELEVANTES = 5;
    private static final int SCORE_MINIMO_RELEVANTE = 30;
    // Tope duro del pool interno por búsqueda — se aplica ANTES de cachear (no solo al devolver),
    // así una búsqueda por esta combinación de keywords+filtros nunca guarda ni devuelve más de
    // esto, quedándose con las de mejor score. Subido de 10 a 40 (refactor de /ofertas) porque
    // ahora el frontend arma "Recomendados" + hasta 4 grupos "por plataforma" de 5 ofertas cada
    // uno a partir de este mismo pool — 10 alcanzaba para una lista plana, no para curar secciones.
    private static final int MAXIMO_OFERTAS_POR_BUSQUEDA = 40;
    private static final Set<String> FUENTES_PRIMARIAS = Set.of("arbeitnow", "remoteok", "getonboard", "torre");

    private final OfertaCacheRepository ofertaCacheRepositorio;
    private final KeywordBusquedaRepository keywordRepositorio;
    private final KeywordRendimientoRepository rendimientoRepositorio;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final KeywordServicio keywordServicio;
    private final ContextoUsuarioActual contextoUsuarioActual;
    private final List<FuenteOfertas> fuentes;

    BuscadorOfertasServicio(OfertaCacheRepository ofertaCacheRepositorio,
                             KeywordBusquedaRepository keywordRepositorio,
                             KeywordRendimientoRepository rendimientoRepositorio,
                             PerfilMarcaPersonalServicio perfilServicio,
                             KeywordServicio keywordServicio,
                             ContextoUsuarioActual contextoUsuarioActual,
                             List<FuenteOfertas> fuentes) {
        this.ofertaCacheRepositorio = ofertaCacheRepositorio;
        this.keywordRepositorio = keywordRepositorio;
        this.rendimientoRepositorio = rendimientoRepositorio;
        this.perfilServicio = perfilServicio;
        this.keywordServicio = keywordServicio;
        this.contextoUsuarioActual = contextoUsuarioActual;
        this.fuentes = fuentes;
    }

    public List<OfertaRespuesta> buscar(String region, String pais, String plataformaOrigen) {
        UUID usuarioId = contextoUsuarioActual.usuarioId();
        List<KeywordBusqueda> keywordsActivas = keywordRepositorio.findAllByUsuarioIdAndActivaTrue(usuarioId);
        List<String> keywords = keywordsActivas.stream().map(KeywordBusqueda::getKeyword).toList();
        if (keywords.isEmpty()) {
            return List.of();
        }

        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtenerSiExiste().orElse(null);
        String hash = HashBusqueda.calcular(keywords, region, pais);
        List<OfertaCache> ofertas = obtenerDesdeCacheOBuscarFresco(usuarioId, hash, keywords, keywordsActivas, region, pais, perfil);

        return rankear(ofertas, perfil).stream()
                .filter(o -> plataformaOrigen == null || plataformaOrigen.equalsIgnoreCase(o.plataformaOrigen()))
                .limit(MAXIMO_OFERTAS_POR_BUSQUEDA)
                .toList();
    }

    /** Se queda con las de mejor score, hasta el tope — se aplica antes de cachear (ver buscar() para el filtro de plataforma, que corre después, sobre esto ya capado). */
    private List<OfertaExterna> limitarACapMaximo(List<OfertaExterna> combinadas, PerfilMarcaPersonalRespuesta perfil) {
        return combinadas.stream()
                .sorted(Comparator.comparingInt((OfertaExterna o) -> scoreDe(o, perfil)).reversed())
                .limit(MAXIMO_OFERTAS_POR_BUSQUEDA)
                .toList();
    }

    private int scoreDe(OfertaExterna oferta, PerfilMarcaPersonalRespuesta perfil) {
        return perfil == null ? 0 : ScoreCompatibilidadOferta.calcular(oferta, perfil);
    }

    private List<OfertaCache> obtenerDesdeCacheOBuscarFresco(UUID usuarioId, String hash, List<String> keywords,
                                                               List<KeywordBusqueda> keywordsActivas,
                                                               String region, String pais,
                                                               PerfilMarcaPersonalRespuesta perfil) {
        List<OfertaCache> cacheadas = ofertaCacheRepositorio.findAllByHashBusquedaAndFechaCacheadoAfter(
                hash, OffsetDateTime.now().minus(VENTANA_CACHE));
        if (!cacheadas.isEmpty()) {
            return cacheadas;
        }

        Map<String, List<OfertaExterna>> resultadosPrimarios = filtrarPorGeografia(
                ejecutarFuentes(fuentesPrimarias(), keywords, region, pais), region, pais);
        List<OfertaExterna> combinadas = new ArrayList<>(resultadosPrimarios.values().stream().flatMap(List::stream).toList());

        // El conteo de relevantes para decidir si hace falta recurrir a fuentes secundarias usa
        // el total combinado hasta acá, sin capar — capar antes de esta decisión podría esconder
        // relevantes reales y disparar fuentes secundarias de más (o de menos).
        long relevantes = contarRelevantes(combinadas, perfil);
        Map<String, List<OfertaExterna>> resultadosSecundarios = Map.of();
        if (relevantes < UMBRAL_MINIMO_RELEVANTES) {
            resultadosSecundarios = filtrarPorGeografia(
                    ejecutarFuentes(fuentesSecundarias(), keywords, region, pais), region, pais);
            combinadas.addAll(resultadosSecundarios.values().stream().flatMap(List::stream).toList());
        }

        List<OfertaExterna> capadas = limitarACapMaximo(combinadas, perfil);

        ofertaCacheRepositorio.deleteAllByHashBusqueda(hash);
        List<OfertaCache> guardadas = ofertaCacheRepositorio.saveAll(
                capadas.stream().map(o -> aEntidadCache(o, hash)).toList());

        Map<String, List<OfertaExterna>> todosLosResultados = new java.util.HashMap<>(resultadosPrimarios);
        todosLosResultados.putAll(resultadosSecundarios);
        registrarRendimiento(keywordsActivas, todosLosResultados, region, pais, perfil);
        keywordServicio.evaluarPeriodicamenteSiCorresponde(usuarioId);

        return guardadas;
    }

    /**
     * Filtro geográfico duro (CAMBIOS.md: antes región/país solo sumaban puntos de score sin
     * excluir nada — un usuario que filtraba por LATAM seguía viendo ofertas de Alemania porque
     * ninguna fuente descartaba resultados que no matcheaban). Una oferta "global" (remoto
     * verificado, sin país específico — hoy solo Arbeitnow con remote:true y RemoteOK) pasa
     * cualquier filtro; el resto tiene que matchear el país o la región pedidos.
     */
    private Map<String, List<OfertaExterna>> filtrarPorGeografia(
            Map<String, List<OfertaExterna>> porFuente, String region, String pais) {
        if ((region == null || region.isBlank()) && (pais == null || pais.isBlank())) {
            return porFuente;
        }
        Map<String, List<OfertaExterna>> filtrado = new java.util.HashMap<>();
        porFuente.forEach((fuente, ofertas) -> filtrado.put(fuente,
                ofertas.stream().filter(o -> coincideConFiltroGeografico(o, region, pais)).toList()));
        return filtrado;
    }

    private boolean coincideConFiltroGeografico(OfertaExterna oferta, String region, String pais) {
        if ("global".equalsIgnoreCase(oferta.region())) {
            return true;
        }
        boolean coincidePais = pais != null && !pais.isBlank() && pais.equalsIgnoreCase(oferta.pais());
        boolean coincideRegion = region != null && !region.isBlank() && region.equalsIgnoreCase(oferta.region());
        return coincidePais || coincideRegion;
    }

    private List<FuenteOfertas> fuentesPrimarias() {
        return fuentes.stream().filter(f -> FUENTES_PRIMARIAS.contains(f.fuenteInterna())).toList();
    }

    private List<FuenteOfertas> fuentesSecundarias() {
        return fuentes.stream().filter(f -> !FUENTES_PRIMARIAS.contains(f.fuenteInterna())).toList();
    }

    private Map<String, List<OfertaExterna>> ejecutarFuentes(List<FuenteOfertas> fuentesAConsultar,
                                                               List<String> keywords, String region, String pais) {
        List<Mono<Map.Entry<String, List<OfertaExterna>>>> llamadas = fuentesAConsultar.stream()
                .filter(FuenteOfertas::estaDisponible)
                .map(f -> f.buscar(keywords, region, pais)
                        .timeout(TIMEOUT_POR_FUENTE)
                        .onErrorReturn(List.of())
                        .map(lista -> Map.entry(f.fuenteInterna(), lista)))
                .toList();

        if (llamadas.isEmpty()) {
            return Map.of();
        }

        return Flux.merge(llamadas)
                .collectMap(Map.Entry::getKey, Map.Entry::getValue)
                .blockOptional()
                .orElse(Map.of());
    }

    private long contarRelevantes(List<OfertaExterna> ofertas, PerfilMarcaPersonalRespuesta perfil) {
        if (perfil == null) {
            return ofertas.size();
        }
        return ofertas.stream().filter(o -> ScoreCompatibilidadOferta.calcular(o, perfil) >= SCORE_MINIMO_RELEVANTE).count();
    }

    private void registrarRendimiento(List<KeywordBusqueda> keywordsActivas, Map<String, List<OfertaExterna>> porFuente,
                                       String region, String pais, PerfilMarcaPersonalRespuesta perfil) {
        for (KeywordBusqueda keyword : keywordsActivas) {
            for (Map.Entry<String, List<OfertaExterna>> entrada : porFuente.entrySet()) {
                KeywordRendimiento rendimiento = new KeywordRendimiento();
                rendimiento.setKeyword(keyword);
                rendimiento.setFuenteInterna(entrada.getKey());
                rendimiento.setRegion(region);
                rendimiento.setPais(pais);
                rendimiento.setCantidadResultados(entrada.getValue().size());
                rendimiento.setCantidadRelevantes((int) contarRelevantes(entrada.getValue(), perfil));
                rendimientoRepositorio.save(rendimiento);
            }
        }
    }

    private List<OfertaRespuesta> rankear(List<OfertaCache> ofertas, PerfilMarcaPersonalRespuesta perfil) {
        return ofertas.stream()
                .map(o -> OfertaRespuesta.desdeEntidad(o, perfil == null ? 0 : ScoreCompatibilidadOferta.calcular(aOfertaExterna(o), perfil)))
                .sorted(Comparator.comparingInt(OfertaRespuesta::scoreCompatibilidad).reversed())
                .toList();
    }

    private OfertaExterna aOfertaExterna(OfertaCache o) {
        return new OfertaExterna(o.getIdExterno(), o.getEmpresa(), o.getPuesto(), o.getDescripcion(),
                o.getUrlOferta(), o.getPais(), o.getRegion(), o.getModalidad(), o.getRangoSalarial(),
                o.getFechaPublicacion(), o.getPlataformaOrigen(), o.getFuenteInterna());
    }

    private OfertaCache aEntidadCache(OfertaExterna o, String hash) {
        OfertaCache cache = new OfertaCache();
        cache.setHashBusqueda(hash);
        cache.setFuenteInterna(o.fuenteInterna());
        cache.setPlataformaOrigen(o.plataformaOrigen());
        cache.setIdExterno(o.idExterno());
        cache.setEmpresa(o.empresa());
        cache.setPuesto(o.puesto());
        cache.setDescripcion(o.descripcion());
        cache.setUrlOferta(o.urlOferta());
        cache.setPais(o.pais());
        cache.setRegion(o.region());
        cache.setModalidad(o.modalidad());
        cache.setRangoSalarial(o.rangoSalarial());
        cache.setFechaPublicacion(o.fechaPublicacion());
        return cache;
    }
}
