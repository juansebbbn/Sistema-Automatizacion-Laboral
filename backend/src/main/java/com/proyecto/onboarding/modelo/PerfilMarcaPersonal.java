package com.proyecto.onboarding.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

/**
 * Perfil de marca personal (documentacion/SPEC.md sección 6.4) — la base de todo el sistema.
 * Se completa progresivamente en 5 bloques a través del wizard de onboarding; desde que la app
 * es multi-usuario (CAMBIOS.md, 19/08/2026) cada usuario tiene a lo sumo una fila propia,
 * identificada por usuario_id (ver PerfilMarcaPersonalServicio para el manejo de esa regla).
 *
 * Los campos de tipo lista (industrias_interes, pilares_contenido, etc.) se mapean directo a
 * columnas Postgres text[] usando el soporte nativo de arrays de Hibernate 6
 * (@JdbcTypeCode(SqlTypes.ARRAY)) — no hace falta ninguna librería adicional para esto.
 *
 * Se usa Lombok acá (a diferencia de Usuario, que se escribió a mano) por la cantidad de campos:
 * 20+ getters/setters a mano no aportan nada y dificultan ver la estructura real de la entidad.
 */
@Entity
@Table(name = "perfil_marca_personal")
@Getter
@Setter
@NoArgsConstructor
public class PerfilMarcaPersonal {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    // Bloque 1: objetivo
    @Column(name = "objetivo_principal", nullable = false)
    private String objetivoPrincipal;

    @Column(name = "rol_buscado")
    private String rolBuscado;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "industrias_interes", columnDefinition = "text[]")
    private List<String> industriasInteres;

    @Column(name = "modalidad")
    private String modalidad;

    @Column(name = "ubicacion")
    private String ubicacion;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "paises_interes", columnDefinition = "text[]")
    private List<String> paisesInteres;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "regiones_interes", columnDefinition = "text[]")
    private List<String> regionesInteres;

    // Bloque 2: marca personal
    @Column(name = "descripcion_una_frase")
    private String descripcionUnaFrase;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "pilares_contenido", columnDefinition = "text[]")
    private List<String> pilaresContenido;

    @Column(name = "tono")
    private String tono;

    @Column(name = "logros_destacados")
    private String logrosDestacados;

    @Column(name = "linea_roja")
    private String lineaRoja;

    // Bloque 3: personalidad y voz auténtica
    @Column(name = "diferenciador")
    private String diferenciador;

    @Column(name = "anecdota_profesional")
    private String anecdotaProfesional;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "valores_no_negociables", columnDefinition = "text[]")
    private List<String> valoresNoNegociables;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "tres_palabras", columnDefinition = "text[]")
    private List<String> tresPalabras;

    @Column(name = "referente_profesional")
    private String referenteProfesional;

    @Column(name = "interes_personal")
    private String interesPersonal;

    // Bloque 4: trayectoria y contexto
    @Column(name = "primer_trabajo_relevante")
    private String primerTrabajoRelevante;

    @Column(name = "percepcion_a_desmentir")
    private String percepcionADesmentir;

    @Column(name = "certificaciones_estudios")
    private String certificacionesEstudios;

    // Bloque 5: ritmo y formato
    @Column(name = "frecuencia_posteo_semanal")
    private Integer frecuenciaPosteoSemanal;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "formatos_preferidos", columnDefinition = "text[]")
    private List<String> formatosPreferidos;

    @Column(name = "bloques_completados", nullable = false)
    private int bloquesCompletados;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
