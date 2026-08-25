package com.proyecto.trackers.candidaturas.modelo;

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
 * Tracker 2 — Candidaturas laborales (CAMBIOS.md, 20/08/2026). Reemplaza a la vieja "Candidatura"
 * de com.proyecto.ofertas: etapa de proceso de selección real (aplicado → ... → oferta/rechazo)
 * en vez del viejo par estado+etapaActual+nivelInteres. Puede nacer a mano o desde "Analizar
 * oferta" del módulo de Ofertas (que sigue existiendo tal cual) — en ese caso llegan completos
 * scoreCompatibilidad/tipoContacto/valorContacto/recomendacionContacto; si se crea a mano, quedan
 * en null.
 */
@Entity
@Table(name = "tracker_candidaturas")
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

    private String fuente;

    @Column(nullable = false)
    private String etapa = "aplicado";

    @Column(name = "fecha_aplicacion")
    private LocalDate fechaAplicacion;

    @Column(name = "proxima_accion")
    private String proximaAccion;

    @Column(name = "proxima_accion_fecha")
    private LocalDate proximaAccionFecha;

    @Column(name = "salario_rango")
    private String salarioRango;

    @Column(name = "url_oferta")
    private String urlOferta;

    @ManyToOne
    @JoinColumn(name = "contacto_id")
    private Contacto contacto;

    private String notas;

    @Column(name = "score_compatibilidad")
    private Integer scoreCompatibilidad;

    @Column(name = "tipo_contacto")
    private String tipoContacto;

    @Column(name = "valor_contacto")
    private String valorContacto;

    @Column(name = "recomendacion_contacto")
    private String recomendacionContacto;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
