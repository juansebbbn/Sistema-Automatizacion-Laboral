package com.proyecto.ofertas.modelo;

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

/** Registro de cuántos resultados trajo cada keyword por búsqueda (documentacion/SPEC.md sección 9.2) — nunca se expone fuente_interna al frontend (sección 9.5). */
@Entity
@Table(name = "keywords_rendimiento")
@Getter
@Setter
@NoArgsConstructor
public class KeywordRendimiento {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "keyword_id")
    private KeywordBusqueda keyword;

    @Column(name = "fuente_interna", nullable = false)
    private String fuenteInterna;

    private String region;

    private String pais;

    @Column(name = "cantidad_resultados", nullable = false)
    private int cantidadResultados;

    @Column(name = "cantidad_relevantes", nullable = false)
    private int cantidadRelevantes;

    @CreationTimestamp
    @Column(name = "fecha_busqueda", nullable = false, updatable = false)
    private OffsetDateTime fechaBusqueda;
}
