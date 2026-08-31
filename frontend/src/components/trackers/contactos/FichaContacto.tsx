"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contacto, InteraccionContacto } from "@/lib/tipos";
import { ETAPAS_CONTACTO, CANALES_CONTACTO } from "./constantes";

export default function FichaContacto({
  contacto,
  interacciones,
}: {
  contacto: Contacto;
  interacciones: InteraccionContacto[];
}) {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [agregandoInteraccion, setAgregandoInteraccion] = useState(false);
  const [generandoMensaje, setGenerandoMensaje] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);

  async function actualizar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    const formulario = new FormData(evento.currentTarget);
    const datos = {
      nombre: String(formulario.get("nombre") ?? "").trim(),
      contexto: String(formulario.get("contexto") ?? "") || null,
      empresa: String(formulario.get("empresa") ?? "") || null,
      relacion: String(formulario.get("relacion") ?? "") || null,
      etapa: String(formulario.get("etapa") ?? contacto.etapa),
      proximaAccion: String(formulario.get("proximaAccion") ?? "") || null,
      proximaAccionFecha: String(formulario.get("proximaAccionFecha") ?? "") || null,
      canalPreferido: String(formulario.get("canalPreferido") ?? "") || null,
      notas: String(formulario.get("notas") ?? "") || null,
    };
    await fetch(`/api/trackers/contactos/${contacto.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);
    router.refresh();
  }

  async function eliminar() {
    if (!confirm(`¿Eliminar a ${contacto.nombre}? Esta acción no se puede deshacer.`)) return;
    setEliminando(true);
    await fetch(`/api/trackers/contactos/${contacto.id}`, { method: "DELETE" });
    router.push("/seguimiento/contactos");
    router.refresh();
  }

  async function agregarInteraccion(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAgregandoInteraccion(true);
    const formulario = new FormData(evento.currentTarget);
    const datos = {
      tipo: String(formulario.get("tipo") ?? "").trim(),
      fecha: String(formulario.get("fecha") ?? "") || null,
      detalle: String(formulario.get("detalle") ?? "") || null,
    };
    await fetch(`/api/trackers/contactos/${contacto.id}/interacciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setAgregandoInteraccion(false);
    (evento.target as HTMLFormElement).reset();
    router.refresh();
  }

  async function generarMensaje() {
    setGenerandoMensaje(true);
    setErrorMensaje(null);
    setMensaje(null);
    const respuesta = await fetch(`/api/trackers/contactos/${contacto.id}/mensaje-reconexion`, { method: "POST" });
    setGenerandoMensaje(false);
    if (!respuesta.ok) {
      setErrorMensaje("No se pudo generar el mensaje (¿está configurada la IA?).");
      return;
    }
    const cuerpo = await respuesta.json();
    setMensaje(cuerpo.texto);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={actualizar} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Nombre *</label>
            <input name="nombre" defaultValue={contacto.nombre} required className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Empresa o rubro</label>
            <input name="empresa" defaultValue={contacto.empresa ?? ""} className="w-full" />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-medium text-ink">Dónde nos conocimos / contexto</label>
            <input name="contexto" defaultValue={contacto.contexto ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Relación</label>
            <input name="relacion" defaultValue={contacto.relacion ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Etapa</label>
            <select name="etapa" defaultValue={contacto.etapa} className="w-full">
              {ETAPAS_CONTACTO.map((e) => (
                <option key={e.valor} value={e.valor}>{e.etiqueta}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Canal preferido</label>
            <select name="canalPreferido" defaultValue={contacto.canalPreferido ?? ""} className="w-full">
              {CANALES_CONTACTO.map((c) => (
                <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Próxima acción</label>
            <input name="proximaAccion" defaultValue={contacto.proximaAccion ?? ""} className="w-full" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Fecha próxima acción</label>
            <input type="date" name="proximaAccionFecha" defaultValue={contacto.proximaAccionFecha ?? ""} className="w-full" />
          </div>
          {contacto.scoreAlineacion !== null && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink">Score de alineación</label>
              <p className="rounded-md bg-canvas px-3 py-2 text-sm text-slate">{contacto.scoreAlineacion} / 100</p>
            </div>
          )}
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-medium text-ink">Notas</label>
            <textarea name="notas" defaultValue={contacto.notas ?? ""} rows={3} className="w-full" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={guardando}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
          <button
            type="button"
            onClick={eliminar}
            disabled={eliminando}
            className="text-sm text-red-600 hover:underline disabled:opacity-50"
          >
            {eliminando ? "Eliminando..." : "Eliminar contacto"}
          </button>
        </div>
      </form>

      <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Mensaje de reconexión (IA)</h2>
        <button
          onClick={generarMensaje}
          disabled={generandoMensaje}
          className="rounded-md border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary-tint disabled:opacity-50"
        >
          {generandoMensaje ? "Generando..." : "Generar mensaje"}
        </button>
        {errorMensaje && <p className="text-sm text-red-600">{errorMensaje}</p>}
        {mensaje && <p className="whitespace-pre-wrap rounded-md bg-canvas p-3 text-sm text-ink">{mensaje}</p>}
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Interacciones</h2>
        <ul className="space-y-2">
          {interacciones.map((i) => (
            <li key={i.id} className="rounded-md bg-canvas px-3 py-2 text-sm">
              <span className="font-medium text-ink">{i.tipo}</span>
              {i.fecha && <span className="text-slate-soft"> · {i.fecha}</span>}
              {i.detalle && <p className="mt-1 text-slate">{i.detalle}</p>}
            </li>
          ))}
          {interacciones.length === 0 && <p className="text-sm text-slate-soft">Sin interacciones registradas.</p>}
        </ul>

        <form onSubmit={agregarInteraccion} className="flex flex-wrap items-end gap-2 border-t border-border pt-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Tipo *</label>
            <input name="tipo" required placeholder="Llamada, mensaje..." className="w-40" />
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
            disabled={agregandoInteraccion}
            className="rounded-md bg-primary px-3 py-2 text-xs font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            Agregar
          </button>
        </form>
      </div>
    </div>
  );
}
