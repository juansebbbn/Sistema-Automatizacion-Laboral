"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Candidatura, Contacto } from "@/lib/tipos";
import { ETAPAS_CANDIDATURA } from "./constantes";
import { CeldaSelect, CeldaTexto } from "@/components/trackers/CeldasEditables";

const CLASE_HOVER = "hover:bg-candidaturas-tint";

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

  return (
    <div className="space-y-3">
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

      <div className="overflow-x-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="w-full min-w-[1780px] text-sm">
          <thead className="border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <th className="px-3 py-2">Empresa</th>
              <th className="px-3 py-2">Puesto</th>
              <th className="px-3 py-2">Etapa</th>
              <th className="px-3 py-2">Fuente</th>
              <th className="px-3 py-2">Fecha aplicación</th>
              <th className="px-3 py-2">Próxima acción</th>
              <th className="px-3 py-2">Fecha próxima acción</th>
              <th className="px-3 py-2">Salario</th>
              <th className="px-3 py-2">URL oferta</th>
              <th className="px-3 py-2">Contacto</th>
              <th className="px-3 py-2">Score</th>
              <th className="px-3 py-2">Tipo de contacto</th>
              <th className="px-3 py-2">Valor del contacto</th>
              <th className="px-3 py-2">Recomendación</th>
              <th className="px-3 py-2">Notas</th>
              <th className="px-3 py-2">Actualizado</th>
              <th className="px-3 py-2">Detalle</th>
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
                  <Link href={`/ofertas/candidaturas/${c.id}`} className="whitespace-nowrap text-xs font-medium text-candidaturas hover:underline">
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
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
