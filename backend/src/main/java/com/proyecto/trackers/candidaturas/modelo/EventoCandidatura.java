package com.proyecto.trackers.candidaturas.modelo;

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

/** Historial de eventos de una candidatura — alimenta la "tasa de avance" mostrada en el tablero. */
@Entity
@Table(name = "tracker_candidaturas_eventos")
@Getter
@Setter
@NoArgsConstructor
public class EventoCandidatura {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "candidatura_id", nullable = false)
    private Candidatura candidatura;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private LocalDate fecha = LocalDate.now();

    private String detalle;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
