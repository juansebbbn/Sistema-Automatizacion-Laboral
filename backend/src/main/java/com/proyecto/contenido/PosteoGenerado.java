package com.proyecto.contenido;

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
import org.hibernate.type.SqlTypes;

/** Un resultado generado (documentacion/SPEC.md sección 8.2) — una fila por formato pedido en cada corrida. */
@Entity
@Table(name = "posteos_generados")
@Getter
@Setter
@NoArgsConstructor
public class PosteoGenerado {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String tema;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "formatos_solicitados", columnDefinition = "text[]", nullable = false)
    private List<String> formatosSolicitados;

    @Column(nullable = false)
    private String formato;

    @Column(name = "contenido_generado", nullable = false)
    private String contenidoGenerado;

    @Column(name = "guia_visual_generada")
    private String guiaVisualGenerada;

    @Column(name = "paso_autocritica", nullable = false)
    private boolean pasoAutocritica;

    @Column(nullable = false)
    private String estado = "generado";

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
