package com.proyecto.empresas.modelo;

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
import org.hibernate.annotations.UpdateTimestamp;

/**
 * Empresa del tracker — CRM liviano estilo Excel (CAMBIOS.md, 26/08/2026: simplificado, sin
 * research automático ni campos de identidad legal/financiera; mismo espíritu que
 * trackers.contactos.modelo.Contacto).
 *
 * Sin colecciones @OneToMany hacia ContactoEmpresa/InteraccionEmpresa a propósito: con
 * "open-in-view: false" (application.yml) esas colecciones lazy no se pueden leer fuera de la
 * transacción de guardado, y ningún servicio de este módulo usa @Transactional (mismo criterio
 * que el resto de la app — ver ContactoServicio). EmpresaServicio arma el detalle consultando
 * ContactoEmpresaRepository/InteraccionEmpresaRepository directo, y el borrado en cascada ya lo
 * resuelve la FK "on delete cascade" de la migración, sin necesitar el mapeo JPA.
 */
@Entity
@Table(name = "empresas")
@Getter
@Setter
@NoArgsConstructor
public class Empresa {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private String nombre;

    @Column(name = "sitio_web")
    private String sitioWeb;

    private String rubro;

    @Column(name = "tamanio_estimado")
    private String tamanioEstimado;

    private String ubicacion;

    @Column(name = "empleados_estimado")
    private String empleadosEstimado;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
