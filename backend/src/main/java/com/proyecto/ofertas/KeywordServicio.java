package com.proyecto.ofertas;

import com.proyecto.claude.AnthropicCliente;
import com.proyecto.ofertas.dto.KeywordClaude;
import com.proyecto.ofertas.dto.KeywordRespuesta;
import com.proyecto.onboarding.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

/**
 * Genera y mantiene las keywords de búsqueda (documentacion/SPEC.md sección 9.2) — el usuario
 * nunca las escribe a mano. La desactivación de las que rinden mal se evalúa cada 20 búsquedas
 * registradas, sin scheduler propio: se dispara desde el propio flujo de búsqueda
 * (BuscadorOfertasServicio), que ya sabe cuándo se acaba de registrar rendimiento nuevo.
 */
@Service
public class KeywordServicio {

    private static final int CADA_N_BUSQUEDAS = 20;
    private static final int MINIMO_BUSQUEDAS_PARA_EVALUAR = 3;

    private static final String PROMPT_SISTEMA_GENERAR = """
            Sos un asistente que extrae keywords de búsqueda de empleo concretas a partir del \
            perfil de marca personal de un usuario. Respondés ÚNICAMENTE con un JSON válido, sin \
            texto adicional, con esta forma exacta:
            {"keywords": [{"keyword": "término de búsqueda concreto", "origen": "rol_buscado" | \
            "industria_interes" | "pilar_contenido" | "skill_detectada"}]}

            Generá entre 8 y 15 keywords: variantes del rol buscado (con y sin seniority, \
            sinónimos reales del mercado), términos de las industrias de interés, y skills \
            técnicas o temáticas que se puedan inferir de los pilares de contenido. Cada keyword \
            debe ser algo que tenga sentido buscar literalmente en un buscador de empleo — nada \
            de frases largas.
            """;

    private static final String PROMPT_USUARIO_GENERAR = """
            Rol buscado: %s
            Industrias de interés: %s
            Pilares de contenido: %s
            """;

    private static final String PROMPT_SISTEMA_VARIANTES = """
            Sos un asistente que propone nuevas keywords de búsqueda de empleo, inspiradas en \
            cuáles rindieron bien para este usuario. Respondés ÚNICAMENTE con un JSON válido, sin \
            texto adicional, con esta forma exacta:
            {"keywords": [{"keyword": "término nuevo", "origen": "skill_detectada"}]}

            Generá entre 3 y 6 keywords nuevas, variantes o cercanas semánticamente a las que \
            rindieron bien — no repitas ninguna de las que ya funcionaron.
            """;

    private static final String PROMPT_USUARIO_VARIANTES = "Keywords que ya rindieron bien: %s";

    private final KeywordBusquedaRepository keywordRepositorio;
    private final KeywordRendimientoRepository rendimientoRepositorio;
    private final PerfilMarcaPersonalServicio perfilServicio;
    private final AnthropicCliente anthropicCliente;

    public KeywordServicio(KeywordBusquedaRepository keywordRepositorio,
                            KeywordRendimientoRepository rendimientoRepositorio,
                            PerfilMarcaPersonalServicio perfilServicio,
                            AnthropicCliente anthropicCliente) {
        this.keywordRepositorio = keywordRepositorio;
        this.rendimientoRepositorio = rendimientoRepositorio;
        this.perfilServicio = perfilServicio;
        this.anthropicCliente = anthropicCliente;
    }

    public List<KeywordRespuesta> listar() {
        return keywordRepositorio.findAll().stream().map(KeywordRespuesta::desdeEntidad).toList();
    }

    /** Se llama al completar el onboarding, o cuando el usuario lo pide de nuevo manualmente (SPEC.md sección 9.2). */
    public List<KeywordRespuesta> generarKeywordsIniciales() {
        PerfilMarcaPersonalRespuesta perfil = perfilServicio.obtener();

        String promptUsuario = PROMPT_USUARIO_GENERAR.formatted(
                valorOVacio(perfil.rolBuscado()),
                listaOVacia(perfil.industriasInteres()),
                listaOVacia(perfil.pilaresContenido()));

        KeywordClaude resultado = anthropicCliente.generarJson(PROMPT_SISTEMA_GENERAR, promptUsuario, KeywordClaude.class);

        List<String> yaActivas = keywordRepositorio.findAllByActivaTrue().stream()
                .map(k -> k.getKeyword().toLowerCase()).toList();

        List<KeywordBusqueda> nuevas = resultado.keywords().stream()
                .filter(item -> item.keyword() != null && !item.keyword().isBlank())
                .filter(item -> !yaActivas.contains(item.keyword().toLowerCase()))
                .map(item -> {
                    KeywordBusqueda k = new KeywordBusqueda();
                    k.setKeyword(item.keyword());
                    k.setOrigen(item.origen());
                    return k;
                })
                .toList();

        keywordRepositorio.saveAll(nuevas);
        return listar();
    }

    /**
     * Se dispara desde el flujo normal de búsqueda cada ~20 búsquedas registradas (SPEC.md
     * sección 9.2) — no hace falta un scheduler propio porque el disparador es el propio uso.
     */
    void evaluarPeriodicamenteSiCorresponde() {
        long totalBusquedas = rendimientoRepositorio.count();
        if (totalBusquedas == 0 || totalBusquedas % CADA_N_BUSQUEDAS != 0) {
            return;
        }
        List<String> queRindieronBien = obtenerKeywordsQueRindieronBien();
        desactivarKeywordsDeBajoRendimiento();
        if (!queRindieronBien.isEmpty()) {
            generarVariantesDesdeLasQueRindieronBien(queRindieronBien);
        }
    }

    /** Package-private para poder testear la lógica de desactivación sin depender del contador de "cada 20". */
    void desactivarKeywordsDeBajoRendimiento() {
        for (KeywordBusqueda keyword : keywordRepositorio.findAllByActivaTrue()) {
            var rendimientos = rendimientoRepositorio.findAllByKeywordId(keyword.getId());
            if (rendimientos.size() < MINIMO_BUSQUEDAS_PARA_EVALUAR) {
                continue;
            }
            boolean nuncaTrajoAlgoRelevante = rendimientos.stream().allMatch(r -> r.getCantidadRelevantes() == 0);
            if (nuncaTrajoAlgoRelevante) {
                keyword.setActiva(false);
                keywordRepositorio.save(keyword);
            }
        }
    }

    /** Package-private para poder testearla aislada del conteo de "cada 20". */
    List<String> obtenerKeywordsQueRindieronBien() {
        return keywordRepositorio.findAllByActivaTrue().stream()
                .filter(k -> rendimientoRepositorio.findAllByKeywordId(k.getId()).stream()
                        .anyMatch(r -> r.getCantidadRelevantes() > 0))
                .map(KeywordBusqueda::getKeyword)
                .toList();
    }

    private void generarVariantesDesdeLasQueRindieronBien(List<String> keywordsQueRindieronBien) {
        String promptUsuario = PROMPT_USUARIO_VARIANTES.formatted(String.join(", ", keywordsQueRindieronBien));
        KeywordClaude resultado = anthropicCliente.generarJson(PROMPT_SISTEMA_VARIANTES, promptUsuario, KeywordClaude.class);

        List<String> yaActivas = keywordRepositorio.findAllByActivaTrue().stream()
                .map(k -> k.getKeyword().toLowerCase()).toList();

        List<KeywordBusqueda> nuevas = resultado.keywords().stream()
                .filter(item -> item.keyword() != null && !item.keyword().isBlank())
                .filter(item -> !yaActivas.contains(item.keyword().toLowerCase()))
                .map(item -> {
                    KeywordBusqueda k = new KeywordBusqueda();
                    k.setKeyword(item.keyword());
                    k.setOrigen(item.origen());
                    return k;
                })
                .toList();

        keywordRepositorio.saveAll(nuevas);
    }

    private String valorOVacio(String valor) {
        return valor == null || valor.isBlank() ? "sin especificar" : valor;
    }

    private String listaOVacia(List<String> valores) {
        return valores == null || valores.isEmpty() ? "sin especificar" : String.join(", ", valores);
    }
}
