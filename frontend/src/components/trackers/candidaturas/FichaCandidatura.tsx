"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Candidatura, Contacto, EventoCandidatura } from "@/lib/tipos";
import { ETAPAS_CANDIDATURA } from "./constantes";

export default function FichaCandidatura({
  candidatura,
  eventos,
  contactos,
}: {
  candidatura: Candidatura;
  eventos: EventoCandidatura[];
  contactos: Contacto[];
}) {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [agregandoEvento, setAgregandoEvento] = useState(false);

  async function actualizar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    const formulario = new FormData(evento.currentTarget);
    const contactoId = String(formulario.get("contactoId") ?? "");
    const datos = {
      empresa: String(formulario.get("empresa") ?? "").trim(),
      puesto: String(formulario.get("puesto") ?? "").trim(),
      fuente: String(formulario.get("fuente") ?? "") || null,
      etapa: String(formulario.get("etapa") ?? candidatura.etapa),
      fechaAplicacion: String(formulario.get("fechaAplicacion") ?? "") || null,
      proximaAccion: String(formulario.get("proximaAccion") ?? "") || null,
      proximaAccionFecha: String(formulario.get("proximaAccionFecha") ?? "") || null,
      salarioRango: String(formulario.get("salarioRango") ?? "") || null,
      urlOferta: String(formulario.get("urlOferta") ?? "") || null,
      contactoId: contactoId || null,
      notas: String(formulario.get("notas") ?? "") || null,
    };
    await fetch(`/api/trackers/candidaturas/${candidatura.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);
    router.refresh();
  }

  async function eliminar() {
    if (!confirm(`¿Eliminar la candidatura en ${candidatura.empresa}? Esta acción no se puede deshacer.`)) return;
    setEliminando(true);
    await fetch(`/api/trackers/candidaturas/${candidatura.id}`, { method: "DELETE" });
    router.push("/seguimiento/candidaturas");
    router.refresh();
  }

  async function agregarEvento(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAgregandoEvento(true);
    const formulario = new FormData(evento.currentTarget);
    const datos = {
      tipo: String(formulario.get("tipo") ?? "").trim(),
      fecha: String(formulario.get("fecha") ?? "") || null,
      detalle: String(formulario.get("detalle") ?? "") || null,
    };
    await fetch(`/api/trackers/candidaturas/${candidatura.id}/eventos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setAgregandoEvento(false);
    (evento.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={actualizar} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Empresa *</label>
            <input name="empresa" defaultValue={candidatura.empresa} required className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Puesto *</label>
            <input name="puesto" defaultValue={candidatura.puesto} required className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Fuente</label>
            <input name="fuente" defaultValue={candidatura.fuente ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Etapa</label>
            <select name="etapa" defaultValue={candidatura.etapa} className="w-full">
              {ETAPAS_CANDIDATURA.map((e) => (
                <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Fecha de aplicación</label>
            <input type="date" name="fechaAplicacion" defaultValue={candidatura.fechaAplicacion ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Salario / rango</label>
            <input name="salarioRango" defaultValue={candidatura.salarioRango ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Próxima acción</label>
            <input name="proximaAccion" defaultValue={candidatura.proximaAccion ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Fecha próxima acción</label>
            <input type="date" name="proximaAccionFecha" defaultValue={candidatura.proximaAccionFecha ?? ""} className="w-full" />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-medium text-ink">Link a la publicación</label>
            <input name="urlOferta" defaultValue={candidatura.urlOferta ?? ""} className="w-full" />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-medium text-ink">Contacto vinculado</label>
            <select name="contactoId" defaultValue={candidatura.contactoId ?? ""} className="w-full">
              <option value="">Sin vincular</option>
              {contactos.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          {candidatura.scoreCompatibilidad !== null && (
            <div className="space-y-1 sm:col-span-2 rounded-md bg-canvas p-3 text-sm">
              <p className="font-medium text-ink">Score de compatibilidad (IA): {candidatura.scoreCompatibilidad}</p>
              {candidatura.recomendacionContacto && <p className="mt-1 text-slate">{candidatura.recomendacionContacto}</p>}
            </div>
          )}
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-medium text-ink">Notas</label>
            <textarea name="notas" defaultValue={candidatura.notas ?? ""} rows={3} className="w-full" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={guardando}
            className="rounded-md bg-candidaturas px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
          <button
            type="button"
            onClick={eliminar}
            disabled={eliminando}
            className="text-sm text-red-600 hover:underline disabled:opacity-50"
          >
            {eliminando ? "Eliminando..." : "Eliminar candidatura"}
          </button>
        </div>
      </form>

      <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Línea de tiempo</h2>
        <ul className="space-y-2">
          {eventos.map((e) => (
            <li key={e.id} className="rounded-md bg-canvas px-3 py-2 text-sm">
              <span className="font-medium text-ink">{e.tipo}</span>
              {e.fecha && <span className="text-slate-soft"> · {e.fecha}</span>}
              {e.detalle && <p className="mt-1 text-slate">{e.detalle}</p>}
            </li>
          ))}
          {eventos.length === 0 && <p className="text-sm text-slate-soft">Sin eventos registrados.</p>}
        </ul>

        <form onSubmit={agregarEvento} className="flex flex-wrap items-end gap-2 border-t border-border pt-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Tipo *</label>
            <input name="tipo" required placeholder="Entrevista, mail..." className="w-40" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Fecha</label>
            <input type="date" name="fecha" />
          </div>
          <div className="space-y-1 grow">
            <label className="block text-xs font-medium text-ink">Detalle</label>
            <input name="detalle" className="w-full" />
          </div>
          <button
            type="submit"
            disabled={agregandoEvento}
            className="rounded-md bg-candidaturas px-3 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            Agregar
          </button>
        </form>
      </div>
    </div>
  );
}
