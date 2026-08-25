package com.proyecto.contenido.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.ArrayList;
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

    // Imágenes de ejemplo que se le mandaron a Claude como referencia visual para esta corrida
    // (CAMBIOS.md, 21/08/2026) — cuando el estado pasa a "usado", cada una suma a su contador de
    // vecesUsadaEnPosteoGustado (ver ContenidoServicio.actualizarEstado).
    @ManyToMany
    @JoinTable(name = "posteo_generado_imagenes",
            joinColumns = @JoinColumn(name = "posteo_generado_id"),
            inverseJoinColumns = @JoinColumn(name = "imagen_ejemplo_id"))
    private List<ImagenEjemploContenido> imagenesUsadas = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
