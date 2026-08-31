"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contacto, ItemContenido } from "@/lib/tipos";
import { ESTADOS_CONTENIDO, PLATAFORMAS_CONTENIDO, FORMATOS_CONTENIDO } from "./constantes";

export default function FichaItemContenido({
  item,
  contactos,
}: {
  item: ItemContenido;
  contactos: Contacto[];
}) {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  async function actualizar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    const formulario = new FormData(evento.currentTarget);
    const contactoId = String(formulario.get("contactoId") ?? "");
    const datos = {
      titulo: String(formulario.get("titulo") ?? "").trim(),
      plataforma: String(formulario.get("plataforma") ?? "") || null,
      estado: String(formulario.get("estado") ?? item.estado),
      formato: String(formulario.get("formato") ?? "") || null,
      fechaProgramada: String(formulario.get("fechaProgramada") ?? "") || null,
      fechaPublicada: String(formulario.get("fechaPublicada") ?? "") || null,
      urlPublicado: String(formulario.get("urlPublicado") ?? "") || null,
      notasBorrador: String(formulario.get("notasBorrador") ?? "") || null,
      contactoId: contactoId || null,
    };
    await fetch(`/api/trackers/contenido/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);
    router.refresh();
  }

  async function eliminar() {
    if (!confirm(`¿Eliminar "${item.titulo}"? Esta acción no se puede deshacer.`)) return;
    setEliminando(true);
    await fetch(`/api/trackers/contenido/${item.id}`, { method: "DELETE" });
    router.push("/seguimiento/contenido");
    router.refresh();
  }

  return (
    <form onSubmit={actualizar} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Título / tema *</label>
          <input name="titulo" defaultValue={item.titulo} required className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Plataforma</label>
          <select name="plataforma" defaultValue={item.plataforma ?? ""} className="w-full">
            {PLATAFORMAS_CONTENIDO.map((p) => (
              <option key={p.valor} value={p.valor}>{p.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Formato</label>
          <select name="formato" defaultValue={item.formato ?? ""} className="w-full">
            {FORMATOS_CONTENIDO.map((f) => (
              <option key={f.valor} value={f.valor}>{f.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Estado</label>
          <select name="estado" defaultValue={item.estado} className="w-full">
            {ESTADOS_CONTENIDO.map((e) => (
              <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Fecha programada</label>
          <input type="date" name="fechaProgramada" defaultValue={item.fechaProgramada ?? ""} className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Fecha publicada</label>
          <input type="date" name="fechaPublicada" defaultValue={item.fechaPublicada ?? ""} className="w-full" />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-ink">Link publicado</label>
          <input name="urlPublicado" defaultValue={item.urlPublicado ?? ""} placeholder="https://..." className="w-full" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Contacto vinculado</label>
          <select name="contactoId" defaultValue={item.contactoId ?? ""} className="w-full">
            <option value="">Sin vincular</option>
            {contactos.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="block text-xs font-medium text-ink">Notas o borrador rápido</label>
          <textarea name="notasBorrador" defaultValue={item.notasBorrador ?? ""} rows={5} className="w-full" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="submit"
          disabled={guardando}
          className="rounded-md bg-contenido px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
        <button
          type="button"
          onClick={eliminar}
          disabled={eliminando}
          className="text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          {eliminando ? "Eliminando..." : "Eliminar contenido"}
        </button>
      </div>
    </form>
  );
}
