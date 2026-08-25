package com.proyecto.auditor.modelo;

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

/** Una corrida del auditor de perfil (documentacion/SPEC.md sección 7.2) — nunca se actualiza, cada auditoría nueva es una fila nueva (historial). */
@Entity
@Table(name = "auditorias_perfil")
@Getter
@Setter
@NoArgsConstructor
public class AuditoriaPerfil {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String plataforma;

    @Column(nullable = false)
    private String campo;

    @Column(name = "contenido_actual")
    private String contenidoActual;

    @Column(nullable = false)
    private String estado;

    private String sugerencia;

    private String comentario;

    @CreationTimestamp
    @Column(name = "fecha_auditoria", nullable = false, updatable = false)
    private OffsetDateTime fechaAuditoria;
}
