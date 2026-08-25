package com.proyecto.contenido.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Un ejemplo de la biblioteca few-shot (documentacion/SPEC.md sección 8.2). "formato" es la
 * carpeta lógica (filtro de primer nivel); "pilarContenido" el filtro de segundo nivel dentro
 * de esa carpeta. "origen" distingue lo curado a mano de lo que el propio usuario aprobó
 * (feedback loop, sección 8.1 punto 4).
 *
 * "usuarioId" es NULLABLE a propósito (CAMBIOS.md, 19/08/2026 — multi-usuario): NULL identifica
 * la biblioteca semilla compartida entre todos los usuarios (origen 'curado_manual'); un id real
 * identifica un ejemplo personal aprobado por ese usuario puntual (origen 'aprobado_por_usuario'),
 * que nunca se mezcla con la biblioteca de otro usuario.
 */
@Entity
@Table(name = "ejemplos_contenido")
@Getter
@Setter
@NoArgsConstructor
public class EjemploContenido {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id")
    private UUID usuarioId;

    @Column(nullable = false)
    private String formato;

    @Column(name = "pilar_contenido")
    private String pilarContenido;

    @Column(nullable = false)
    private String contenido;

    @Column(name = "guia_visual")
    private String guiaVisual;

    @Column(nullable = false)
    private String origen;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "metricas_referencia", columnDefinition = "jsonb")
    private String metricasReferencia;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
