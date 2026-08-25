package com.proyecto.contenido.modelo;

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

/**
 * Una imagen de ejemplo de la carpeta compartida en disco (CAMBIOS.md, 21/08/2026) —
 * {@code backend/storage/imagenes-ejemplo/<formato>/<archivo>}, que el desarrollador cura a mano
 * copiando archivos ahí (no hay upload desde la app). No es por-usuario: todas las imágenes son
 * visibles para cualquier usuario, igual que la biblioteca semilla compartida de
 * {@link EjemploContenido}.
 *
 * Cada fila se sincroniza desde el disco (ver {@link com.proyecto.contenido.servicio.AlmacenImagenesEjemplo#listarArchivos} y
 * {@code ContenidoServicio.sincronizarDesdeDisco}): "rutaArchivo" es la clave natural que
 * identifica el archivo físico, así que un archivo nuevo en la carpeta crea una fila nueva sola,
 * y una fila cuyo archivo ya no existe se borra sola.
 *
 * La preferencia de cada usuario por esta imagen (me gusta / usada en un posteo que le gustó) es
 * un dato aparte — ver {@link ImagenEjemploPreferencia} — para no duplicar el archivo por usuario.
 */
@Entity
@Table(name = "imagenes_ejemplo_contenido")
@Getter
@Setter
@NoArgsConstructor
public class ImagenEjemploContenido {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String formato;

    @Column(name = "ruta_archivo", nullable = false, unique = true)
    private String rutaArchivo;

    @Column(name = "media_type", nullable = false)
    private String mediaType;

    @CreationTimestamp
    @Column(name = "creado_en", nullable = false, updatable = false)
    private OffsetDateTime creadoEn;
}
