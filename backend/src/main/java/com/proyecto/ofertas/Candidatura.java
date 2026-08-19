package com.proyecto.ofertas;

import com.proyecto.networking.ContactoNetworking;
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

/** Una candidatura trackeada (documentacion/SPEC.md sección 9.7). */
@Entity
@Table(name = "candidaturas")
@Getter
@Setter
@NoArgsConstructor
public class Candidatura {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String empresa;

    @Column(nullable = false)
    private String puesto;

    @Column(name = "fuente_interna")
    private String fuenteInterna;

    @Column(name = "plataforma_origen")
    private String plataformaOrigen;

    @Column(name = "url_oferta")
    private String urlOferta;

    private String modalidad;

    private String ubicacion;

    private String pais;

    private String region;

    @Column(name = "rango_salarial")
    private String rangoSalarial;

    @Column(name = "score_compatibilidad")
    private Integer scoreCompatibilidad;

    @Column(nullable = false)
    private String estado = "guardada";

    @Column(name = "etapa_actual")
    private String etapaActual;

    @Column(name = "nivel_interes", nullable = false)
    private String nivelInteres = "sin_evaluar";

    @Column(name = "fecha_postulacion")
    private LocalDate fechaPostulacion;

    @UpdateTimestamp
    @Column(name = "fecha_ultima_actualizacion", nullable = false)
    private OffsetDateTime fechaUltimaActualizacion;

    @Column(name = "fecha_proximo_paso")
    private LocalDate fechaProximoPaso;

    @ManyToOne
    @JoinColumn(name = "contacto_id")
    private ContactoNetworking contacto;

    @Column(name = "tipo_contacto")
    private String tipoContacto;

    @Column(name = "valor_contacto")
    private String valorContacto;

    @Column(name = "recomendacion_contacto")
    private String recomendacionContacto;

    @Column(name = "mensaje_enviado")
    private String mensajeEnviado;

    @Column(name = "cv_version")
    private String cvVersion;

    private String notas;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
