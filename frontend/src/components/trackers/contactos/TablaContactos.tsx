"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Contacto } from "@/lib/tipos";
import { CANALES_CONTACTO, ETAPAS_CONTACTO } from "./constantes";
import { CeldaSelect, CeldaTexto } from "@/components/trackers/CeldasEditables";

// Tabla estilo Excel (CAMBIOS.md, 22/08/2026): todos los atributos del contacto como columna,
// siempre visibles aunque la lista esté vacía (el gate de app/networking/tracker/page.tsx ya no
// oculta la tabla). "Nombre" dejó de ser el link a la ficha — ahora es una celda editable más; el
// acceso a la ficha completa (mensaje de reconexión IA, interacciones, eliminar) quedó en
// "Detalle". `scoreAlineacion` es de solo lectura: ContactoServicio lo recalcula solo en cada
// actualizar()/agregarInteraccion(), así que editarlo a mano se pisaría en el próximo guardado.
//
// Pedido puntual (PROGRESO.md, 22/08/2026): que la tabla sea "expandible". Con 15 columnas, el
// `max-w-5xl` de la página (app/networking/tracker/page.tsx) la deja scrolleando horizontal
// aunque la pantalla sea ancha. En vez de tocar el ancho de la página entera (afecta también el
// título y los filtros, y otras páginas comparten ese mismo layout), la tabla se puede expandir a
// pantalla completa con un botón — se sale del flujo normal con `position: fixed` y ocupa todo el
// viewport, sin depender de ningún contenedor padre. Escape también la contrae.
function IconoExpandir({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 3.75h4.5m-4.5 0v4.5m0-4.5L9 9M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9M3.75 20.25h4.5m-4.5 0v-4.5m0 4.5L9 15M20.25 20.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
      />
    </svg>
  );
}

function IconoContraer({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className} aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5M15 15l5.25 5.25"
      />
    </svg>
  );
}

export default function TablaContactos({ contactos }: { contactos: Contacto[] }) {
  const router = useRouter();
  const [filtroEtapa, setFiltroEtapa] = useState("");
  const [orden, setOrden] = useState<"asc" | "desc">("asc");
  const [expandida, setExpandida] = useState(false);

  useEffect(() => {
    if (!expandida) return;
    function alEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") setExpandida(false);
    }
    window.addEventListener("keydown", alEscape);
    // Bloquea el scroll del body mientras la tabla está en pantalla completa — sin esto quedan
    // dos scrolls superpuestos (el de la tabla y el de la página de atrás).
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alEscape);
      document.body.style.overflow = overflowPrevio;
    };
  }, [expandida]);

  const filas = useMemo(() => {
    const filtradas = filtroEtapa ? contactos.filter((c) => c.etapa === filtroEtapa) : contactos;
    return [...filtradas].sort((a, b) => {
      const fechaA = a.proximaAccionFecha ?? "9999-99-99";
      const fechaB = b.proximaAccionFecha ?? "9999-99-99";
      return orden === "asc" ? fechaA.localeCompare(fechaB) : fechaB.localeCompare(fechaA);
    });
  }, [contactos, filtroEtapa, orden]);

  async function guardarCampo(id: string, campo: string, valor: unknown) {
    await fetch(`/api/trackers/contactos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [campo]: valor }),
    });
    router.refresh();
  }

  return (
    <div className={expandida ? "fixed inset-0 z-40 space-y-3 overflow-auto bg-canvas p-6" : "space-y-3"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select value={filtroEtapa} onChange={(e) => setFiltroEtapa(e.target.value)} className="text-sm">
            <option value="">Todas las etapas</option>
            {ETAPAS_CONTACTO.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
          <button
            onClick={() => setOrden(orden === "asc" ? "desc" : "asc")}
            className="rounded-md border border-border bg-white px-3 py-1.5 text-xs text-slate hover:bg-primary-tint"
          >
            Próxima acción {orden === "asc" ? "↑" : "↓"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setExpandida((v) => !v)}
          aria-label={expandida ? "Contraer tabla" : "Expandir tabla"}
          title={expandida ? "Contraer tabla" : "Expandir tabla"}
          className="flex items-center justify-center rounded-md border border-border bg-white p-2 text-slate-soft transition-colors hover:bg-primary-tint hover:text-primary"
        >
          {expandida ? <IconoContraer className="h-4 w-4" /> : <IconoExpandir className="h-4 w-4" />}
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="w-full min-w-[1680px] text-sm">
          <thead className="border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <th className="px-3 py-2">Nombre</th>
              <th className="px-3 py-2">Empresa</th>
              <th className="px-3 py-2">Etapa</th>
              <th className="px-3 py-2">Contexto</th>
              <th className="px-3 py-2">Relación</th>
              <th className="px-3 py-2">Último contacto</th>
              <th className="px-3 py-2">Próxima acción</th>
              <th className="px-3 py-2">Fecha próxima acción</th>
              <th className="px-3 py-2">Canal preferido</th>
              <th className="px-3 py-2">URL LinkedIn</th>
              <th className="px-3 py-2">Tags</th>
              <th className="px-3 py-2">Notas</th>
              <th className="px-3 py-2">Score</th>
              <th className="px-3 py-2">Actualizado</th>
              <th className="px-3 py-2">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.nombre} requerido claseTexto="font-medium text-ink" onGuardar={(v) => guardarCampo(c.id, "nombre", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.empresa ?? ""} onGuardar={(v) => guardarCampo(c.id, "empresa", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={c.etapa} opciones={ETAPAS_CONTACTO} onGuardar={(v) => guardarCampo(c.id, "etapa", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.contexto ?? ""} onGuardar={(v) => guardarCampo(c.id, "contexto", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.relacion ?? ""} placeholder="Ex compañero, referido..." onGuardar={(v) => guardarCampo(c.id, "relacion", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.ultimoContacto ?? ""} tipo="date" claseTexto="font-data" onGuardar={(v) => guardarCampo(c.id, "ultimoContacto", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.proximaAccion ?? ""} onGuardar={(v) => guardarCampo(c.id, "proximaAccion", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.proximaAccionFecha ?? ""} tipo="date" claseTexto="font-data" onGuardar={(v) => guardarCampo(c.id, "proximaAccionFecha", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={c.canalPreferido ?? ""} opciones={CANALES_CONTACTO} onGuardar={(v) => guardarCampo(c.id, "canalPreferido", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.urlLinkedin ?? ""} tipo="url" onGuardar={(v) => guardarCampo(c.id, "urlLinkedin", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto
                    valor={c.tags?.join(", ") ?? ""}
                    placeholder="separadas por coma"
                    onGuardar={(v) => guardarCampo(c.id, "tags", v.split(",").map((t) => t.trim()).filter(Boolean))}
                  />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.notas ?? ""} multilinea onGuardar={(v) => guardarCampo(c.id, "notas", v)} />
                </td>
                <td className="px-3 py-2 font-data text-slate-soft">{c.scoreAlineacion ?? "—"}</td>
                <td className="px-3 py-2 font-data text-xs text-slate-soft">{new Date(c.actualizadoEn).toLocaleDateString("es-AR")}</td>
                <td className="px-3 py-2">
                  <Link href={`/networking/tracker/${c.id}`} className="whitespace-nowrap text-xs font-medium text-primary hover:underline">
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
            {filas.length === 0 && (
              <tr>
                <td colSpan={15} className="px-3 py-6 text-center text-slate-soft">
                  {contactos.length === 0 ? "Todavía no cargaste contactos." : "Sin contactos para este filtro."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
