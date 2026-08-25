package com.proyecto.trackers.contactos.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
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
 * Tracker 1 — Contactos (CAMBIOS.md, 20/08/2026). Reemplaza al viejo "contactos_networking":
 * mismo espíritu (alimentado a mano o importando el Connections.csv de LinkedIn — nunca se
 * scrapea nada, principio rector del sistema), pero con "etapa" como el embudo real de networking
 * (objetivo → contactado → en_conversacion → activo/dormido) en vez del viejo "estado_relacion"
 * libre. Score de alineación y matching por CSV se mantienen como capa extra sobre este esquema
 * (ver ContactoServicio y CalculadoraScoreAlineacion).
 */
@Entity
@Table(name = "tracker_contactos")
@Getter
@Setter
@NoArgsConstructor
public class Contacto {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String nombre;

    private String contexto;

    private String empresa;

    private String relacion;

    @Column(nullable = false)
    private String etapa = "objetivo";

    @Column(name = "ultimo_contacto")
    private LocalDate ultimoContacto;

    @Column(name = "proxima_accion")
    private String proximaAccion;

    @Column(name = "proxima_accion_fecha")
    private LocalDate proximaAccionFecha;

    @Column(name = "canal_preferido")
    private String canalPreferido;

    private String notas;

    @Column(name = "url_linkedin")
    private String urlLinkedin;

    @Column(name = "score_alineacion")
    private Integer scoreAlineacion;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    private List<String> tags;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
