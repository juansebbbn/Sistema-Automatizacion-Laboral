"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ContactoEmpresa } from "@/lib/tipos";

export default function SeccionContactos({ empresaId, contactos }: { empresaId: string; contactos: ContactoEmpresa[] }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setGuardando(true);

    const formulario = new FormData(evento.currentTarget);
    const datos = {
      nombre: String(formulario.get("nombre") ?? "").trim(),
      cargo: String(formulario.get("cargo") ?? "") || null,
      email: String(formulario.get("email") ?? "") || null,
      telefono: String(formulario.get("telefono") ?? "") || null,
      linkedinUrl: String(formulario.get("linkedinUrl") ?? "") || null,
    };

    const respuesta = await fetch(`/api/empresas/${empresaId}/contactos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setError("No se pudo agregar el contacto.");
      return;
    }
    (evento.target as HTMLFormElement).reset();
    setAbierto(false);
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Contactos ({contactos.length})</h2>
        {!abierto && (
          <button type="button" onClick={() => setAbierto(true)} className="text-xs font-medium text-primary hover:underline">
            + Agregar contacto
          </button>
        )}
      </div>

      {contactos.length === 0 ? (
        <p className="text-sm text-slate-soft">Todavía no cargaste ningún contacto de esta empresa.</p>
      ) : (
        <ul className="divide-y divide-border">
          {contactos.map((contacto) => (
            <li key={contacto.id} className="py-2 text-sm">
              <p className="font-medium text-ink">
                {contacto.nombre}
                {contacto.cargo && <span className="font-normal text-slate"> — {contacto.cargo}</span>}
              </p>
              <p className="text-xs text-slate-soft">
                {[contacto.email, contacto.telefono].filter(Boolean).join(" · ") || "Sin datos de contacto"}
              </p>
            </li>
          ))}
        </ul>
      )}

      {abierto && (
        <form onSubmit={crear} className="space-y-3 rounded-md border border-border p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Nombre *</label>
              <input name="nombre" required className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Cargo</label>
              <input name="cargo" className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Email</label>
              <input name="email" type="email" className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Teléfono</label>
              <input name="telefono" className="w-full" />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-medium text-ink">LinkedIn</label>
              <input name="linkedinUrl" className="w-full" />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={guardando}
              className="rounded-md bg-success px-3 py-1.5 text-xs font-medium text-white hover:bg-success-dark disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar contacto"}
            </button>
            <button type="button" onClick={() => setAbierto(false)} className="text-xs text-slate-soft hover:text-primary">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
