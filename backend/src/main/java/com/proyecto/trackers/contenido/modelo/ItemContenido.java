package com.proyecto.trackers.contenido.modelo;

import com.proyecto.trackers.contactos.modelo.Contacto;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/**
 * Tracker 3 — Contenido que posteamos (CAMBIOS.md, 20/08/2026). Nuevo: no reemplaza al generador
 * de contenido por IA ("posteos_generados", que sigue existiendo aparte y produce borradores) —
 * este es el calendario editorial que sigue el proceso de publicación de cada pieza, se haya
 * escrito a mano o generado ahí, desde la idea hasta que queda publicada.
 */
@Entity
@Table(name = "tracker_contenido")
@Getter
@Setter
@NoArgsConstructor
public class ItemContenido {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String titulo;

    private String plataforma;

    @Column(nullable = false)
    private String estado = "idea";

    private String formato;

    @Column(name = "fecha_programada")
    private LocalDate fechaProgramada;

    @Column(name = "fecha_publicada")
    private LocalDate fechaPublicada;

    @Column(name = "url_publicado")
    private String urlPublicado;

    @Column(name = "notas_borrador")
    private String notasBorrador;

    @ManyToOne
    @JoinColumn(name = "contacto_id")
    private Contacto contacto;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
