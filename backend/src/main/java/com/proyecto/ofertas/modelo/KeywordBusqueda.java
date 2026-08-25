package com.proyecto.ofertas.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

/** Keyword derivada automáticamente del perfil (documentacion/SPEC.md sección 9.2) — el usuario nunca las escribe a mano. */
@Entity
@Table(name = "keywords_busqueda")
@Getter
@Setter
@NoArgsConstructor
public class KeywordBusqueda {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String keyword;

    private String origen;

    @Column(nullable = false)
    private boolean activa = true;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
