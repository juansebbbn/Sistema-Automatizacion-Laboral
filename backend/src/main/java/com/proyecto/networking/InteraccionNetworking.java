package com.proyecto.networking;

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

/** Una interacción registrada con un contacto (documentacion/SPEC.md sección 10.2). */
@Entity
@Table(name = "interacciones_networking")
@Getter
@Setter
@NoArgsConstructor
public class InteraccionNetworking {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "contacto_id", nullable = false)
    private ContactoNetworking contacto;

    @Column(nullable = false)
    private String tipo;

    @Column(nullable = false)
    private LocalDate fecha = LocalDate.now();

    private String detalle;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
