// Arma la agenda combinada de "Próximas acciones" en /seguimiento (CAMBIOS.md, 27/08/2026) a
// partir de las 4 fuentes de fecha de los trackers. Cada una tiene su propio campo y tipo de fecha
// (LocalDate para candidaturas/contactos/contenido, OffsetDateTime para las interacciones de
// empresas) — normalizarlas acá, en un solo lugar, evita que app/seguimiento/page.tsx tenga que
// conocer esas diferencias.
import type {
  AccionPendiente,
  Candidatura,
  Contacto,
  ItemContenido,
  ProximoPasoEmpresa,
} from "./tipos";

export function desdeCandidaturas(candidaturas: Candidatura[]): AccionPendiente[] {
  return candidaturas
    .filter((c) => c.proximaAccion && c.proximaAccionFecha)
    .map((c) => ({
      id: c.id,
      fecha: c.proximaAccionFecha,
      descripcion: `${c.proximaAccion} — ${c.puesto} en ${c.empresa}`,
      modulo: "candidaturas" as const,
      href: `/seguimiento/candidaturas/${c.id}`,
    }));
}

export function desdeContactos(contactos: Contacto[]): AccionPendiente[] {
  return contactos
    .filter((c) => c.proximaAccion && c.proximaAccionFecha)
    .map((c) => ({
      id: c.id,
      fecha: c.proximaAccionFecha,
      descripcion: `${c.proximaAccion} — ${c.nombre}`,
      modulo: "contactos" as const,
      href: `/seguimiento/contactos/${c.id}`,
    }));
}

export function desdeContenido(items: ItemContenido[]): AccionPendiente[] {
  return items
    .filter((i) => i.fechaProgramada && i.estado !== "publicado")
    .map((i) => ({
      id: i.id,
      fecha: i.fechaProgramada,
      descripcion: `Publicar "${i.titulo}"`,
      modulo: "contenido" as const,
      href: `/seguimiento/contenido/${i.id}`,
    }));
}

export function desdeEmpresas(pasos: ProximoPasoEmpresa[]): AccionPendiente[] {
  return pasos
    .filter((p) => p.fechaProximoPaso)
    .map((p) => ({
      id: p.interaccionId,
      // Recorta a "AAAA-MM-DD" (viene como OffsetDateTime completo) para que ordene/agrupe igual
      // que las otras 3 fuentes, que son LocalDate — la hora del próximo paso no se usa en la UI.
      fecha: p.fechaProximoPaso!.slice(0, 10),
      descripcion: `${p.proximoPaso ?? "Próximo paso"} — ${p.empresaNombre}`,
      modulo: "empresas" as const,
      href: `/seguimiento/empresas/${p.empresaId}`,
    }));
}
