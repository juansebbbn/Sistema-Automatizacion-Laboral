package com.proyecto.empresas.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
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
 * Resultado crudo de un research con Claude sobre una empresa — trazabilidad histórica de qué se
 * encontró, con qué fuentes y cuándo (criterio de aceptación del módulo "Empresas").
 *
 * "empresa" es NULLABLE: el research de una empresa nueva se dispara antes de que exista la fila
 * en "empresas" (el usuario confirma/edita los datos del research recién en un paso aparte) — el
 * snapshot se guarda "huérfano", identificado por "usuarioId" (no se puede derivar de una empresa
 * que todavía no existe), y se linkea a la {@link Empresa} recién creada cuando el usuario
 * confirma (pasando el id del snapshot a POST /api/empresas). En un refresco de research sobre una
 * empresa ya existente (POST /api/empresas/{id}/research), "empresa" se completa directo.
 *
 * "datosJson"/"fuentesConsultadas" se guardan como texto JSON crudo (mismo patrón que
 * EjemploContenido.metricasReferencia) en vez de mapear el schema completo a columnas — es el
 * resultado tal cual lo devolvió Claude, con nivel de confianza por campo, y no hace falta
 * consultarlo con SQL estructurado.
 */
@Entity
@Table(name = "empresas_research_snapshots")
@Getter
@Setter
@NoArgsConstructor
public class ResearchSnapshot {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @ManyToOne
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;

    @Column(name = "nombre_buscado", nullable = false)
    private String nombreBuscado;

    @Column(nullable = false)
    private OffsetDateTime fecha = OffsetDateTime.now();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "datos_json", nullable = false, columnDefinition = "jsonb")
    private String datosJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "fuentes_consultadas", columnDefinition = "jsonb")
    private String fuentesConsultadas;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
