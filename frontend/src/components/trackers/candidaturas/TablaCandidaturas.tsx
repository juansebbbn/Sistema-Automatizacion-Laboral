"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Candidatura, Contacto } from "@/lib/tipos";
import { ETAPAS_CANDIDATURA } from "./constantes";
import { CeldaSelect, CeldaTexto } from "@/components/trackers/CeldasEditables";
import ColumnaRedimensionable from "@/components/trackers/ColumnaRedimensionable";

const CLASE_HOVER = "hover:bg-candidaturas-tint";

// Mismo ícono/patrón de expansión a pantalla completa que TablaContactos.tsx (PROGRESO.md,
// 22/08/2026) — con 17 columnas esta tabla es la que más scroll horizontal necesita de las tres.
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

// Tabla estilo Excel (CAMBIOS.md, 22/08/2026): muestra TODOS los atributos de la candidatura como
// columna, siempre — incluso con la lista vacía, el encabezado completo queda visible (lo decide
// el gate de app/ofertas/candidaturas/page.tsx, que ya no oculta la tabla cuando no hay filas).
// Cada celda de texto/fecha/select guarda sola con un PATCH de un solo campo al perder el foco o
// tocar el select — nada de abrir la ficha para editar un dato suelto. "Puesto" dejó de ser el
// link a la ficha (ahora es una celda editable más); el acceso a la ficha completa (línea de
// tiempo, eliminar) quedó en la columna "Detalle".
export default function TablaCandidaturas({
  candidaturas,
  contactos,
}: {
  candidaturas: Candidatura[];
  contactos: Contacto[];
}) {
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
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alEscape);
      document.body.style.overflow = overflowPrevio;
    };
  }, [expandida]);

  const filas = useMemo(() => {
    const filtradas = filtroEtapa ? candidaturas.filter((c) => c.etapa === filtroEtapa) : candidaturas;
    return [...filtradas].sort((a, b) => {
      const fechaA = a.proximaAccionFecha ?? "9999-99-99";
      const fechaB = b.proximaAccionFecha ?? "9999-99-99";
      return orden === "asc" ? fechaA.localeCompare(fechaB) : fechaB.localeCompare(fechaA);
    });
  }, [candidaturas, filtroEtapa, orden]);

  const opcionesContacto = useMemo(
    () => [{ valor: "", etiqueta: "Sin vincular" }, ...contactos.map((c) => ({ valor: c.id, etiqueta: c.nombre }))],
    [contactos]
  );

  async function guardarCampo(id: string, campo: string, valor: unknown) {
    await fetch(`/api/trackers/candidaturas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [campo]: valor }),
    });
    router.refresh();
  }

  // Fila en blanco al final, tipo Excel (pedido puntual del usuario): en vez de abrir el
  // formulario aparte, se completa directo en la tabla. Cada celda guarda en este borrador local
  // (no hay id todavía para hacer PATCH); apenas están los dos campos obligatorios se crea la
  // candidatura en un solo POST y se limpia el borrador — la fila real que vuelve del refresh
  // reemplaza a la de borrador, y queda una nueva fila en blanco lista para la próxima carga.
  const [filaNueva, setFilaNueva] = useState<Record<string, string>>({});
  const [creando, setCreando] = useState(false);

  async function actualizarBorrador(campo: string, valor: string) {
    const borrador = { ...filaNueva, [campo]: valor };
    setFilaNueva(borrador);
    if (!borrador.empresa?.trim() || !borrador.puesto?.trim()) return;

    setCreando(true);
    const respuesta = await fetch("/api/trackers/candidaturas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        empresa: borrador.empresa.trim(),
        puesto: borrador.puesto.trim(),
        etapa: "aplicado",
      }),
    });
    setCreando(false);
    if (respuesta.ok) {
      setFilaNueva({});
      router.refresh();
    }
  }

  return (
    <div className={expandida ? "fixed inset-0 z-40 space-y-3 overflow-auto bg-canvas p-6" : "space-y-3"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select value={filtroEtapa} onChange={(e) => setFiltroEtapa(e.target.value)} className="text-sm">
            <option value="">Todas las etapas</option>
            {ETAPAS_CANDIDATURA.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
          <button
            onClick={() => setOrden(orden === "asc" ? "desc" : "asc")}
            className="rounded-md border border-border bg-white px-3 py-1.5 text-xs text-slate hover:bg-candidaturas-tint"
          >
            Próxima acción {orden === "asc" ? "↑" : "↓"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setExpandida((v) => !v)}
          aria-label={expandida ? "Contraer tabla" : "Expandir tabla"}
          title={expandida ? "Contraer tabla" : "Expandir tabla"}
          className="flex items-center justify-center rounded-md border border-border bg-white p-2 text-slate-soft transition-colors hover:bg-candidaturas-tint hover:text-candidaturas"
        >
          {expandida ? <IconoContraer className="h-4 w-4" /> : <IconoExpandir className="h-4 w-4" />}
        </button>
      </div>

      {/* Pedido puntual del usuario: no solo las columnas, la tabla entera tiene que poder
          agrandarse en los dos ejes — `resize` (nativo del navegador, sin JS) agrega el tirador
          en la esquina inferior derecha para estirar alto Y ancho. El thead queda `sticky` porque,
          al haber scroll interno, sin esto el encabezado desaparece apenas se baja una fila. */}
      <div className="h-[420px] min-h-[160px] min-w-[320px] resize overflow-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="table-fixed text-sm">
          <thead className="sticky top-0 z-10 border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <ColumnaRedimensionable anchoInicial={160}>Empresa</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={200}>Puesto</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={120}>Etapa</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={120}>Fuente</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={130}>Fecha aplicación</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={160}>Próxima acción</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={150}>Fecha próxima acción</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={110}>Salario</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={160}>URL oferta</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={150}>Contacto</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={80}>Score</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={130}>Tipo de contacto</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={140}>Valor del contacto</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={180}>Recomendación</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={200}>Notas</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={110}>Actualizado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={80}>Detalle</ColumnaRedimensionable>
            </tr>
          </thead>
          <tbody>
            {filas.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.empresa} requerido claseHover={CLASE_HOVER} claseTexto="font-medium text-ink" onGuardar={(v) => guardarCampo(c.id, "empresa", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.puesto} requerido claseHover={CLASE_HOVER} claseTexto="text-ink" onGuardar={(v) => guardarCampo(c.id, "puesto", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={c.etapa} opciones={ETAPAS_CANDIDATURA} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "etapa", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.fuente ?? ""} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "fuente", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.fechaAplicacion ?? ""} tipo="date" claseHover={CLASE_HOVER} claseTexto="font-data" onGuardar={(v) => guardarCampo(c.id, "fechaAplicacion", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.proximaAccion ?? ""} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "proximaAccion", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.proximaAccionFecha ?? ""} tipo="date" claseHover={CLASE_HOVER} claseTexto="font-data" onGuardar={(v) => guardarCampo(c.id, "proximaAccionFecha", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.salarioRango ?? ""} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "salarioRango", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.urlOferta ?? ""} tipo="url" claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "urlOferta", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaSelect valor={c.contactoId ?? ""} opciones={opcionesContacto} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "contactoId", v || null)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.scoreCompatibilidad?.toString() ?? ""} tipo="number" claseHover={CLASE_HOVER} claseTexto="font-data" onGuardar={(v) => guardarCampo(c.id, "scoreCompatibilidad", v === "" ? null : Number(v))} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.tipoContacto ?? ""} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "tipoContacto", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.valorContacto ?? ""} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "valorContacto", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.recomendacionContacto ?? ""} claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "recomendacionContacto", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={c.notas ?? ""} multilinea claseHover={CLASE_HOVER} onGuardar={(v) => guardarCampo(c.id, "notas", v)} />
                </td>
                <td className="px-3 py-2 font-data text-xs text-slate-soft">{new Date(c.actualizadoEn).toLocaleDateString("es-AR")}</td>
                <td className="px-3 py-2">
                  <Link href={`/seguimiento/candidaturas/${c.id}`} className="whitespace-nowrap text-xs font-medium text-candidaturas hover:underline">
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
            <tr className="border-b border-dashed border-candidaturas-tint bg-candidaturas-tint/30">
              <td className="px-1 py-1">
                <CeldaTexto valor={filaNueva.empresa ?? ""} placeholder="+ Empresa" claseHover={CLASE_HOVER} claseTexto="font-medium text-ink" onGuardar={(v) => actualizarBorrador("empresa", v)} />
              </td>
              <td className="px-1 py-1">
                <CeldaTexto valor={filaNueva.puesto ?? ""} placeholder="+ Puesto" claseHover={CLASE_HOVER} claseTexto="text-ink" onGuardar={(v) => actualizarBorrador("puesto", v)} />
              </td>
              <td colSpan={15} className="px-3 py-1 text-xs text-slate-soft">
                {creando ? "Creando…" : "Completá empresa y puesto para agregar una candidatura nueva."}
              </td>
            </tr>
            {filas.length === 0 && (
              <tr>
                <td colSpan={17} className="px-3 py-6 text-center text-slate-soft">
                  {candidaturas.length === 0 ? "Todavía no cargaste candidaturas." : "Sin candidaturas para este filtro."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
