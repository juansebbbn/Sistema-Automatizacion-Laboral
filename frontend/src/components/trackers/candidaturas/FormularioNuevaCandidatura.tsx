"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contacto } from "@/lib/tipos";
import { ETAPAS_CANDIDATURA } from "./constantes";

// Alta manual de una candidatura (CAMBIOS.md, 20/08/2026) — el contacto vinculado se elige de una
// lista (aclaración explícita del usuario: "elegirlo de una lista en vez de tipearlo de nuevo").
export default function FormularioNuevaCandidatura({ contactos }: { contactos: Contacto[] }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setGuardando(true);

    const formulario = new FormData(evento.currentTarget);
    const contactoId = String(formulario.get("contactoId") ?? "");
    const datos = {
      empresa: String(formulario.get("empresa") ?? "").trim(),
      puesto: String(formulario.get("puesto") ?? "").trim(),
      fuente: String(formulario.get("fuente") ?? "") || null,
      etapa: String(formulario.get("etapa") ?? "aplicado"),
      fechaAplicacion: String(formulario.get("fechaAplicacion") ?? "") || null,
      proximaAccion: String(formulario.get("proximaAccion") ?? "") || null,
      proximaAccionFecha: String(formulario.get("proximaAccionFecha") ?? "") || null,
      salarioRango: String(formulario.get("salarioRango") ?? "") || null,
      urlOferta: String(formulario.get("urlOferta") ?? "") || null,
      contactoId: contactoId || null,
      notas: String(formulario.get("notas") ?? "") || null,
    };

    const respuesta = await fetch("/api/trackers/candidaturas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setError("No se pudo crear la candidatura.");
      return;
    }
    (evento.target as HTMLFormElement).reset();
    setAbierto(false);
    router.refresh();
  }

  if (!abierto) {
    return (
      <button
        onClick={() => setAbierto(true)}
        className="rounded-md bg-candidaturas px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        + Nueva candidatura
      </button>
    );
  }

  return (
    <form onSubmit={crear} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Nueva candidatura</h2>
        <button type="button" onClick={() => setAbierto(false)} className="text-xs text-slate-soft hover:text-candidaturas">
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Empresa *</label>
          <input name="empresa" required className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Puesto *</label>
          <input name="puesto" required className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Fuente</label>
          <input name="fuente" placeholder="LinkedIn, referido, web..." className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Etapa</label>
          <select name="etapa" defaultValue="aplicado" className="w-full">
            {ETAPAS_CANDIDATURA.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Fecha de aplicación</label>
          <input type="date" name="fechaAplicacion" className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Salario / rango</label>
          <input name="salarioRango" className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Próxima acción</label>
          <input name="proximaAccion" className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Fecha próxima acción</label>
          <input type="date" name="proximaAccionFecha" className="w-full" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Link a la publicación</label>
          <input name="urlOferta" placeholder="https://..." className="w-full" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Contacto vinculado</label>
          <select name="contactoId" defaultValue="" className="w-full">
            <option value="">Sin vincular</option>
            {contactos.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Notas</label>
          <textarea name="notas" rows={2} className="w-full" />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={guardando}
        className="rounded-md bg-candidaturas px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
      >
        {guardando ? "Guardando..." : "Crear candidatura"}
      </button>
    </form>
  );
}
