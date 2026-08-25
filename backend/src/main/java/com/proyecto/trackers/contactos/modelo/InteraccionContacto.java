package com.proyecto.trackers.contactos.modelo;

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

/** Una interacción registrada con un contacto del tracker — alimenta el score y el mensaje de reconexión por IA. */
@Entity
@Table(name = "tracker_contactos_interacciones")
@Getter
@Setter
@NoArgsConstructor
public class InteraccionContacto {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "contacto_id", nullable = false)
    private Contacto contacto;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private LocalDate fecha = LocalDate.now();

    private String detalle;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
