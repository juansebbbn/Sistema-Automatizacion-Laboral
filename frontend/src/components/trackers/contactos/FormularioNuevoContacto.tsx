"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ETAPAS_CONTACTO, CANALES_CONTACTO } from "./constantes";

// Alta manual de un contacto (CAMBIOS.md, 20/08/2026) — colapsado por defecto para no ocupar
// espacio arriba del tablero/tabla en la vista habitual de "ya tengo contactos cargados".
export default function FormularioNuevoContacto() {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setGuardando(true);

    const formulario = new FormData(evento.currentTarget);
    const datos = {
      nombre: String(formulario.get("nombre") ?? "").trim(),
      contexto: String(formulario.get("contexto") ?? "") || null,
      empresa: String(formulario.get("empresa") ?? "") || null,
      relacion: String(formulario.get("relacion") ?? "") || null,
      etapa: String(formulario.get("etapa") ?? "objetivo"),
      proximaAccion: String(formulario.get("proximaAccion") ?? "") || null,
      proximaAccionFecha: String(formulario.get("proximaAccionFecha") ?? "") || null,
      canalPreferido: String(formulario.get("canalPreferido") ?? "") || null,
      notas: String(formulario.get("notas") ?? "") || null,
    };

    const respuesta = await fetch("/api/trackers/contactos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setError("No se pudo crear el contacto.");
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
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
      >
        + Nuevo contacto
      </button>
    );
  }

  return (
    <form onSubmit={crear} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Nuevo contacto</h2>
        <button type="button" onClick={() => setAbierto(false)} className="text-xs text-slate-soft hover:text-primary">
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Nombre *</label>
          <input name="nombre" required className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Empresa o rubro</label>
          <input name="empresa" className="w-full" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Dónde nos conocimos / contexto</label>
          <input name="contexto" className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Relación</label>
          <input name="relacion" placeholder="Ex compañero, referido, mentor..." className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Etapa</label>
          <select name="etapa" defaultValue="objetivo" className="w-full">
            {ETAPAS_CONTACTO.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Canal preferido</label>
          <select name="canalPreferido" defaultValue="" className="w-full">
            {CANALES_CONTACTO.map((c) => (
              <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
            ))}
          </select>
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
          <label className="block text-xs font-medium text-ink">Notas</label>
          <textarea name="notas" rows={2} className="w-full" />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={guardando}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
      >
        {guardando ? "Guardando..." : "Crear contacto"}
      </button>
    </form>
  );
}
