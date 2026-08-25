package com.proyecto.teoria.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Concepto teórico de la página educativa (documentacion/SPEC.md sección 11.1). */
@Entity
@Table(name = "conceptos_teoricos")
@Getter
@Setter
@NoArgsConstructor
public class ConceptoTeorico {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String categoria;

    @Column(nullable = false)
    private String titulo;

    @Column(nullable = false)
    private String resumen;

    @Column(name = "contenido_extendido")
    private String contenidoExtendido;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "bibliografia_relacionada", columnDefinition = "uuid[]")
    private List<UUID> bibliografiaRelacionada;

    @Column(nullable = false)
    private int orden;
}
