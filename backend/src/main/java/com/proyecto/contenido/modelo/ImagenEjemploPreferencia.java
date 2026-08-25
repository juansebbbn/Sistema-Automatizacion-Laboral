package com.proyecto.contenido.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.OffsetDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

/**
 * "Le gustó a este usuario" (CAMBIOS.md, 21/08/2026) — separado de {@link ImagenEjemploContenido}
 * a propósito: la imagen es un archivo compartido entre todos los usuarios, pero la preferencia
 * es individual. Solo existe una fila acá cuando el usuario efectivamente marcó la imagen como
 * "me gusta" (a mano, o automáticamente cuando marca como "usado" un posteo generado con esa
 * imagen) — la ausencia de fila significa "todavía sin preferencia", nunca se persiste un "no me
 * gusta" explícito.
 *
 * "contador" suma en cada señal positiva (me gusta manual, o cada vez que un posteo que usó esta
 * imagen se marca "usado") — es la semilla de un futuro sistema de scoring de imágenes, no el
 * scoring en sí (ver {@link com.proyecto.contenido.servicio.SelectorImagenesEjemplo}).
 */
@Entity
@Table(name = "imagen_ejemplo_preferencias",
        uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id", "imagen_ejemplo_id"}))
@Getter
@Setter
@NoArgsConstructor
public class ImagenEjemploPreferencia {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(name = "imagen_ejemplo_id", nullable = false)
    private UUID imagenEjemploId;

    @Column(nullable = false)
    private int contador = 0;

    @UpdateTimestamp
    @Column(name = "actualizado_en", nullable = false)
    private OffsetDateTime actualizadoEn;
}
