"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contacto } from "@/lib/tipos";
import { ESTADOS_CONTENIDO, PLATAFORMAS_CONTENIDO, FORMATOS_CONTENIDO } from "./constantes";

export default function FormularioNuevoItemContenido({ contactos }: { contactos: Contacto[] }) {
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
      titulo: String(formulario.get("titulo") ?? "").trim(),
      plataforma: String(formulario.get("plataforma") ?? "") || null,
      estado: String(formulario.get("estado") ?? "idea"),
      formato: String(formulario.get("formato") ?? "") || null,
      fechaProgramada: String(formulario.get("fechaProgramada") ?? "") || null,
      fechaPublicada: String(formulario.get("fechaPublicada") ?? "") || null,
      urlPublicado: String(formulario.get("urlPublicado") ?? "") || null,
      notasBorrador: String(formulario.get("notasBorrador") ?? "") || null,
      contactoId: contactoId || null,
    };

    const respuesta = await fetch("/api/trackers/contenido", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setError("No se pudo crear el ítem de contenido.");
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
        + Nuevo contenido
      </button>
    );
  }

  return (
    <form onSubmit={crear} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Nuevo contenido</h2>
        <button type="button" onClick={() => setAbierto(false)} className="text-xs text-slate-soft hover:text-primary">
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Título / tema *</label>
          <input name="titulo" required className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Plataforma</label>
          <select name="plataforma" defaultValue="" className="w-full">
            {PLATAFORMAS_CONTENIDO.map((p) => (
              <option key={p.valor} value={p.valor}>{p.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Formato</label>
          <select name="formato" defaultValue="" className="w-full">
            {FORMATOS_CONTENIDO.map((f) => (
              <option key={f.valor} value={f.valor}>{f.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Estado</label>
          <select name="estado" defaultValue="idea" className="w-full">
            {ESTADOS_CONTENIDO.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Fecha programada</label>
          <input type="date" name="fechaProgramada" className="w-full" />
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
          <label className="block text-xs font-medium text-ink">Notas o borrador rápido</label>
          <textarea name="notasBorrador" rows={3} className="w-full" />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={guardando}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
      >
        {guardando ? "Guardando..." : "Crear contenido"}
      </button>
    </form>
  );
}
