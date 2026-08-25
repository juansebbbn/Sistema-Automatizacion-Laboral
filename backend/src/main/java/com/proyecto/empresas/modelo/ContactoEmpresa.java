package com.proyecto.empresas.modelo;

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

/**
 * Una persona de contacto dentro de una {@link Empresa} del CRM. Se llama "ContactoEmpresa" (no
 * "Contacto" a secas) para no confundirse con com.proyecto.trackers.contactos.modelo.Contacto —
 * ese es la red de networking personal del usuario, este es un contacto puntual de una empresa.
 */
@Entity
@Table(name = "empresas_contactos")
@Getter
@Setter
@NoArgsConstructor
public class ContactoEmpresa {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "empresa_id", nullable = false)
    private Empresa empresa;

    @Column(nullable = false)
    private String nombre;

    private String cargo;

    private String email;

    private String telefono;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
