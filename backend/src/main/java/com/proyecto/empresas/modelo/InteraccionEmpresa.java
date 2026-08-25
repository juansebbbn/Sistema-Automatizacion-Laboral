package com.proyecto.empresas.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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

/**
 * Una interacción del timeline de una {@link Empresa} (llamada, email, reunión o nota). Se llama
 * "InteraccionEmpresa" (mismo criterio que {@link ContactoEmpresa}) para no confundirse con
 * com.proyecto.trackers.contactos.modelo.InteraccionContacto, del tracker de networking personal.
 */
@Entity
@Table(name = "empresas_interacciones")
@Getter
@Setter
@NoArgsConstructor
public class InteraccionEmpresa {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "empresa_id", nullable = false)
    private Empresa empresa;

    @ManyToOne
    @JoinColumn(name = "contacto_id")
    private ContactoEmpresa contacto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoInteraccionEmpresa tipo;

    @Column(nullable = false)
    private OffsetDateTime fecha = OffsetDateTime.now();

    @Column(nullable = false)
    private String responsable;

    @Column(nullable = false)
    private String resumen;

    @Column(name = "proximo_paso")
    private String proximoPaso;

    @Column(name = "fecha_proximo_paso")
    private OffsetDateTime fechaProximoPaso;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
