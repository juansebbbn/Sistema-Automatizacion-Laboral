package com.proyecto.teoria.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Referencia bibliográfica de la página teórica (documentacion/SPEC.md sección 11.1). Contenido estático curado, no generado por IA. */
@Entity
@Table(name = "bibliografia")
@Getter
@Setter
@NoArgsConstructor
public class Bibliografia {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private String titulo;

    private String autor;

    private Integer anio;

    private String tema;

    @Column(name = "descripcion_breve")
    private String descripcionBreve;

    private String url;

    @Column(nullable = false)
    private int orden;
}
