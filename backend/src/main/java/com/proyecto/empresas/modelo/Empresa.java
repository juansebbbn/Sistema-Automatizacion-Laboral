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
 * Empresa del CRM básico — creada a mano o a partir de un {@link ResearchSnapshot} confirmado por
 * el usuario (el research nunca escribe acá directamente, ver módulo "Empresas" del prompt de
 * research). Todos los campos de research quedan sueltos (no embebidos en un value object) porque
 * también se editan a mano en cualquier momento, con o sin research de por medio.
 *
 * Sin colecciones @OneToMany hacia ContactoEmpresa/InteraccionEmpresa/ResearchSnapshot a
 * propósito: con "open-in-view: false" (application.yml) esas colecciones lazy no se pueden leer
 * fuera de la transacción de guardado, y ningún servicio de este módulo usa @Transactional (mismo
 * criterio que el resto de la app — ver ContactoServicio). EmpresaServicio arma el detalle
 * consultando ContactoEmpresaRepository/InteraccionEmpresaRepository directo, y el borrado en
 * cascada ya lo resuelve la FK "on delete cascade" de la migración, sin necesitar el mapeo JPA.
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

    @Column(name = "razon_social", nullable = false)
    private String razonSocial;

    private String cuit;

    @Column(name = "sitio_web")
    private String sitioWeb;

    private String rubro;

    @Column(name = "tamanio_estimado")
    private String tamanioEstimado;

    private String ubicacion;

    @Column(name = "facturacion_estimada")
    private String facturacionEstimada;

    @Column(name = "empleados_estimado")
    private String empleadosEstimado;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "fecha_ultimo_research")
    private OffsetDateTime fechaUltimoResearch;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
