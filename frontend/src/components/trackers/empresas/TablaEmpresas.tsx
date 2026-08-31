"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Empresa } from "@/lib/tipos";
import { CeldaTexto } from "@/components/trackers/CeldasEditables";
import ColumnaRedimensionable from "@/components/trackers/ColumnaRedimensionable";

// Tabla estilo Excel (mismo patrón que TablaContactos.tsx/TablaCandidaturas.tsx) — pedido del
// usuario, 26/08/2026: el tracker de empresas se simplifica a esto, sin research por IA ni campos
// de identidad legal/financiera. Todos los atributos como columna editable inline; la fila en
// blanco del final da de alta con un solo campo obligatorio (nombre), igual que el resto de los
// trackers.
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

export default function TablaEmpresas({ empresas }: { empresas: Empresa[] }) {
  const router = useRouter();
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

  async function guardarCampo(id: string, campo: string, valor: unknown) {
    await fetch(`/api/empresas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [campo]: valor }),
    });
    router.refresh();
  }

  const [creando, setCreando] = useState(false);

  async function crearDesdeFilaVacia(nombre: string) {
    if (!nombre.trim()) return;
    setCreando(true);
    const respuesta = await fetch("/api/empresas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: nombre.trim() }),
    });
    setCreando(false);
    if (respuesta.ok) router.refresh();
  }

  return (
    <div className={expandida ? "fixed inset-0 z-40 space-y-3 overflow-auto bg-canvas p-6" : "space-y-3"}>
      <div className="flex justify-end">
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

      <div className="h-[420px] min-h-[160px] min-w-[320px] resize overflow-auto rounded-lg border border-border bg-white shadow-sm">
        <table className="table-fixed text-sm">
          <thead className="sticky top-0 z-10 border-b border-border bg-canvas text-left text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <ColumnaRedimensionable anchoInicial={180}>Nombre</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={140}>Rubro</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={130}>Tamaño estimado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={150}>Ubicación</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={140}>Empleados estimado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={160}>Sitio web</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={160}>LinkedIn</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={110}>Actualizado</ColumnaRedimensionable>
              <ColumnaRedimensionable anchoInicial={80}>Detalle</ColumnaRedimensionable>
            </tr>
          </thead>
          <tbody>
            {empresas.map((e) => (
              <tr key={e.id} className="border-b border-border last:border-0">
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.nombre} requerido claseTexto="font-medium text-ink" onGuardar={(v) => guardarCampo(e.id, "nombre", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.rubro ?? ""} onGuardar={(v) => guardarCampo(e.id, "rubro", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.tamanioEstimado ?? ""} placeholder="Ej: 11-50" onGuardar={(v) => guardarCampo(e.id, "tamanioEstimado", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.ubicacion ?? ""} onGuardar={(v) => guardarCampo(e.id, "ubicacion", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.empleadosEstimado ?? ""} onGuardar={(v) => guardarCampo(e.id, "empleadosEstimado", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.sitioWeb ?? ""} tipo="url" onGuardar={(v) => guardarCampo(e.id, "sitioWeb", v)} />
                </td>
                <td className="px-1 py-1">
                  <CeldaTexto valor={e.linkedinUrl ?? ""} tipo="url" onGuardar={(v) => guardarCampo(e.id, "linkedinUrl", v)} />
                </td>
                <td className="px-3 py-2 font-data text-xs text-slate-soft">{new Date(e.actualizadoEn).toLocaleDateString("es-AR")}</td>
                <td className="px-3 py-2">
                  <Link href={`/seguimiento/empresas/${e.id}`} className="whitespace-nowrap text-xs font-medium text-primary hover:underline">
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
            <tr className="border-b border-dashed border-primary-tint bg-primary-tint/30">
              <td className="px-1 py-1">
                <CeldaTexto valor="" placeholder="+ Nombre" claseTexto="font-medium text-ink" onGuardar={crearDesdeFilaVacia} />
              </td>
              <td colSpan={8} className="px-3 py-1 text-xs text-slate-soft">
                {creando ? "Creando…" : "Completá el nombre para agregar una empresa nueva."}
              </td>
            </tr>
            {empresas.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-6 text-center text-slate-soft">
                  Todavía no cargaste empresas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
