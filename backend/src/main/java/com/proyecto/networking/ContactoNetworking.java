package com.proyecto.networking;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

/**
 * Un contacto del tracker de networking (documentacion/SPEC.md sección 10.2). Los campos que
 * completa el CSV de LinkedIn (nombre, apellido, posición, empresa, url, primera conexión) se
 * pueden re-importar sin perder los campos que el usuario gestiona a mano (prioridad, notas,
 * tags, estado de la relación, etc.) — ver NetworkingServicio.
 */
@Entity
@Table(name = "contactos_networking")
@Getter
@Setter
@NoArgsConstructor
public class ContactoNetworking {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String nombre;

    private String apellido;

    @Column(name = "posicion_actual")
    private String posicionActual;

    @Column(name = "empresa_actual")
    private String empresaActual;

    private String ubicacion;

    @Column(name = "url_linkedin")
    private String urlLinkedin;

    @Column(name = "primera_conexion")
    private LocalDate primeraConexion;

    @Column(name = "ultima_interaccion")
    private LocalDate ultimaInteraccion;

    @Column(name = "nivel_prioridad", nullable = false)
    private String nivelPrioridad = "sin_evaluar";

    @Column(name = "score_alineacion")
    private Integer scoreAlineacion;

    @Column(name = "tipo_contacto")
    private String tipoContacto;

    @Column(name = "empresa_objetivo", nullable = false)
    private boolean empresaObjetivo;

    @Column(name = "origen_conexion")
    private String origenConexion;

    @Column(name = "estado_relacion", nullable = false)
    private String estadoRelacion = "nueva";

    @Column(name = "proxima_accion")
    private String proximaAccion;

    @Column(name = "fecha_recordatorio")
    private LocalDate fechaRecordatorio;

    private String notas;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    private List<String> tags;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
