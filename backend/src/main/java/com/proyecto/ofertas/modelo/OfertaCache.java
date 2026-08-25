package com.proyecto.ofertas.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

/**
 * Una oferta cacheada (documentacion/SPEC.md sección 9.4). "fuenteInterna" nunca se expone al
 * frontend (sección 9.5) — "plataformaOrigen" sí, es la base del filtro de la sección 9.3.
 */
@Entity
@Table(name = "ofertas_cache")
@Getter
@Setter
@NoArgsConstructor
public class OfertaCache {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "hash_busqueda", nullable = false)
    private String hashBusqueda;

    @Column(name = "fuente_interna", nullable = false)
    private String fuenteInterna;

    @Column(name = "plataforma_origen")
    private String plataformaOrigen;

    @Column(name = "id_externo")
    private String idExterno;

    private String empresa;

    private String puesto;

    private String descripcion;

    @Column(name = "url_oferta")
    private String urlOferta;

    private String pais;

    private String region;

    private String modalidad;

    @Column(name = "rango_salarial")
    private String rangoSalarial;

    @Column(name = "fecha_publicacion")
    private LocalDate fechaPublicacion;

    @CreationTimestamp
    @Column(name = "fecha_cacheado", nullable = false, updatable = false)
    private OffsetDateTime fechaCacheado;
}
