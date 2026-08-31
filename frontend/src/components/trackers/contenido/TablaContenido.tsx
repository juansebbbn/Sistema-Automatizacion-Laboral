"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Contacto, ItemContenido } from "@/lib/tipos";
import { ESTADOS_CONTENIDO, FORMATOS_CONTENIDO, PLATAFORMAS_CONTENIDO } from "./constantes";
import { CeldaSelect, CeldaTexto } from "@/components/trackers/CeldasEditables";
import ColumnaRedimensionable from "@/components/trackers/ColumnaRedimensionable";

const CLASE_HOVER = "hover:bg-contenido-tint";

// Tabla estilo Excel del tracker de contenido (CAMBIOS.md, 22/08/2026) — no existía ninguna vista
// de tabla acá antes (solo Agenda y Tablero), se agregó junto con el resto de los trackers.
// Mismo patrón que TablaCandidaturas/TablaContactos: todas las columnas siempre visibles, cada
// celda guarda sola con un PATCH de un solo campo.
export default function TablaContenido({ items, contactos }: { items: ItemContenido[]; contactos: Contacto[] }) {
  const router = useRouter();
  const [filtroEstado, setFiltroEstado] = useState("");
  const [orden, setOrden] = useState<"asc" | "desc">("desc");

  const filas = useMemo(() => {
    const filtrados = filtroEstado ? items.filter((i) => i.estado === filtroEstado) : items;
    return [...filtrados].sort((a, b) => {
      const fechaA = a.fechaProgramada ?? a.fechaPublicada ?? "9999-99-99";
      const fechaB = b.fechaProgramada ?? b.fechaPublicada ?? "9999-99-99";
      return orden === "asc" ? fechaA.localeCompare(fechaB) : fechaB.localeCompare(fechaA);
    });
  }, [items, filtroEstado, orden]);

  const opcionesContacto = useMemo(
    () => [{ valor: "", etiqueta: "Sin vincular" }, ...contactos.map((c) => ({ valor: c.id, etiqueta: c.nombre }))],
    [contactos]
  );

  async function guardarCampo(id: string, campo: string, valor: unknown) {
    await fetch(`/api/trackers/contenido/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [campo]: valor }),
    });
    router.refresh();
  }

  // Fila en blanco al final, tipo Excel (pedido puntual del usuario) — ver el mismo patrón en
  // TablaCandidaturas.tsx. Único campo obligatorio acá: título. No hace falta estado propio para
  // el valor tipeado: `CeldaTexto` ya maneja su borrador interno mientras se edita, y como el
  // `valor` de esta celda es siempre "" (nunca hay una candidatura real detrás), al confirmar
  // vuelve sola a mostrar el placeholder vacío.
  const [creando, setCreando] = useState(false);

  async function crearDesdeFilaVacia(titulo: string) {
    if (!titulo.trim()) return;
    setCreando(true);
    const respuesta = await fetch("/api/trackers/contenido", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo: titulo.trim(), estado: "idea" }),
    });
    setCreando(false);
    if (respuesta.ok) router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="text-sm">
          <option value="">Todos los estados</option>
          {ESTADOS_CONTENIDO.map((e) => (
            <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
          ))}
        </select>
        <button
          onClick={() => setOrden(orden === "asc" ? "desc" : "asc")}
          className="rounded-md border border-border bg-white px-3 py-1.5 text-xs text-slate hover:bg-contenido-tint"
        >
          Fecha {orden === "asc" ? "↑" : "↓"}
        </button>
      </div>

      {/* Pedido puntual del usuario: no solo las columnas, la tabla entera tiene que poder
          agrandarse en los dos ejes — `resize` (nativo del navegador, sin JS) agrega el tirador
          en la esquina inferior derecha para estirar alto Y ancho. El thead queda `sticky` porque,
          con scroll interno, sin esto el encabezado desaparece apenas se baja una fila. */}
      <div className="h-[420px] min-h-[160px] min-w-[320px] resize overflow-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="table-fixed text-sm">
          <thead className="sticky top-0 z-10 border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <ColumnaRedimensionable anchoInicial={220}>Título</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={120}>Estado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={130}>Plataforma</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={130}>Formato</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={150}>Fecha programada</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={140}>Fecha publicada</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={160}>URL publicado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={150}>Contacto</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={220}>Notas / borrador</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={110}>Actualizado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={80}>Detalle</ColumnaRedimensionable>
            </tr>
          </thead>
          <tbody>
            {filas.map((i) => (
              <tr key={i.id} className="border-b border-border last:border-0">
                <td className="px-1 py-1">
                  <CeldaTexto valor={i.titulo} requerido claseHover={CLASE_HOVER} claseTexto="font-medium text-ink" onGuardar={(v) => guardarCampo(i.id, "titulo", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={i.estado} opciones={ESTADOS_CONTENIDO} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(i.id, "estado", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={i.plataforma ?? ""} opciones={PLATAFORMAS_CONTENIDO} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(i.id, "plataforma", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={i.formato ?? ""} opciones={FORMATOS_CONTENIDO} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(i.id, "formato", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={i.fechaProgramada ?? ""} tipo="date" claseHover={CLASE_HOVER} claseTexto="font-data" onGuardar={(v) => guardarCampo(i.id, "fechaProgramada", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={i.fechaPublicada ?? ""} tipo="date" claseHover={CLASE_HOVER} claseTexto="font-data" onGuardar={(v) => guardarCampo(i.id, "fechaPublicada", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={i.urlPublicado ?? ""} tipo="url" claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(i.id, "urlPublicado", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={i.contactoId ?? ""} opciones={opcionesContacto} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(i.id, "contactoId", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={i.notasBorrador ?? ""} multilinea claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(i.id, "notasBorrador", v)} />
                </td>
                <td className="px-3 py-2 font-data text-xs text-slate-soft">{new Date(i.actualizadoEn).toLocaleDateString("es-AR")}</td>
                <td className="px-3 py-2">
                  <Link href={`/seguimiento/contenido/${i.id}`} className="whitespace-nowrap text-xs font-medium text-contenido hover:underline">
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
            <tr className="border-b border-dashed border-contenido-tint bg-contenido-tint/30">
              <td className="px-1 py-1">
                <CeldaTexto valor="" placeholder="+ Título / tema" claseHover={CLASE_HOVER} claseTexto="font-medium text-ink" onGuardar={crearDesdeFilaVacia} />
              </td>
              <td colSpan={10} className="px-3 py-1 text-xs text-slate-soft">
                {creando ? "Creando…" : "Completá el título para agregar contenido nuevo."}
              </td>
            </tr>
            {filas.length === 0 && (
              <tr>
                <td colSpan={11} className="px-3 py-6 text-center text-slate-soft">
                  {items.length === 0 ? "Todavía no cargaste contenido." : "Sin contenido para este filtro."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
