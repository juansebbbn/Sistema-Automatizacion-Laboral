"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Empresa } from "@/lib/tipos";

/** Datos generales editables — mismo patrón que FichaContacto.tsx: form simple, PATCH al guardar. */
export default function SeccionDatosGenerales({ empresa }: { empresa: Empresa }) {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);

    const formulario = new FormData(evento.currentTarget);
    const datos = {
      nombre: String(formulario.get("nombre") ?? "").trim(),
      rubro: String(formulario.get("rubro") ?? "") || null,
      tamanioEstimado: String(formulario.get("tamanioEstimado") ?? "") || null,
      ubicacion: String(formulario.get("ubicacion") ?? "") || null,
      empleadosEstimado: String(formulario.get("empleadosEstimado") ?? "") || null,
      sitioWeb: String(formulario.get("sitioWeb") ?? "") || null,
      linkedinUrl: String(formulario.get("linkedinUrl") ?? "") || null,
    };

    await fetch(`/api/empresas/${empresa.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);
    router.refresh();
  }

  return (
    <form onSubmit={guardar} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Nombre *</label>
          <input name="nombre" defaultValue={empresa.nombre} required className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Rubro</label>
          <input name="rubro" defaultValue={empresa.rubro ?? ""} className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Tamaño estimado</label>
          <input name="tamanioEstimado" defaultValue={empresa.tamanioEstimado ?? ""} placeholder="Ej: 11-50" className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Ubicación</label>
          <input name="ubicacion" defaultValue={empresa.ubicacion ?? ""} className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Empleados estimado</label>
          <input name="empleadosEstimado" defaultValue={empresa.empleadosEstimado ?? ""} className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Sitio web</label>
          <input name="sitioWeb" type="url" defaultValue={empresa.sitioWeb ?? ""} className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">LinkedIn</label>
          <input name="linkedinUrl" type="url" defaultValue={empresa.linkedinUrl ?? ""} className="w-full" />
        </div>
      </div>

      <button
        type="submit"
        disabled={guardando}
        className="rounded-md bg-success px-4 py-2 text-sm font-medium text-white hover:bg-success-dark disabled:opacity-50"
      >
        {guardando ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}
