"use client";

import { useEffect, useState } from "react";
import type { FormatoInfo, ImagenEjemplo } from "@/lib/tipos";

// Biblioteca de imágenes de ejemplo (CAMBIOS.md, 21/08/2026) — carpeta compartida en disco que
// cura el desarrollador (backend/storage/imagenes-ejemplo/<formato>/), sin upload desde la app.
// Cada usuario solo puede marcar su propia preferencia ("me gusta"); esa señal es la que el
// selector usa para priorizar qué imágenes mandarle a Claude en sus futuras generaciones.
export default function BibliotecaImagenesEjemplo({ formatos }: { formatos: FormatoInfo[] }) {
  const [formatoActivo, setFormatoActivo] = useState(formatos[0]?.valor ?? "");
  const [imagenes, setImagenes] = useState<ImagenEjemplo[]>([]);
  const [cargando, setCargando] = useState(false);
  const [actualizandoId, setActualizandoId] = useState<string | null>(null);

  async function cargar(formato: string) {
    setCargando(true);
    const respuesta = await fetch(`/api/contenido/imagenes-ejemplo?formato=${encodeURIComponent(formato)}`);
    setImagenes(respuesta.ok ? await respuesta.json() : []);
    setCargando(false);
  }

  // fetch-on-cambio-de-formato es el caso de uso textual de useEffect (sincronizar con un
  // sistema externo); no hay forma de evitar el setState de loading sin perder el estado de
  // carga mientras llega la respuesta.
  useEffect(() => {
    if (!formatoActivo) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar(formatoActivo);
  }, [formatoActivo]);

  async function alternarMeGusta(imagen: ImagenEjemplo) {
    setActualizandoId(imagen.id);
    const respuesta = await fetch(`/api/contenido/imagenes-ejemplo/${imagen.id}/me-gusta`, {
      method: imagen.meGusta ? "DELETE" : "POST",
    });
    setActualizandoId(null);
    if (!respuesta.ok) return;
    const actualizada = (await respuesta.json()) as ImagenEjemplo;
    setImagenes((actual) => actual.map((i) => (i.id === actualizada.id ? actualizada : i)));
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-ink">Formato</label>
        <select value={formatoActivo} onChange={(e) => setFormatoActivo(e.target.value)} className="text-xs">
          {formatos.map((f) => (
            <option key={f.valor} value={f.valor}>{f.etiqueta}</option>
          ))}
        </select>
      </div>

      {cargando ? (
        <p className="text-xs text-slate-soft">Cargando...</p>
      ) : imagenes.length === 0 ? (
        <p className="text-xs text-slate-soft">
          Sin imágenes curadas para este formato todavía — se agregan copiando archivos en
          <code className="mx-1 rounded bg-canvas px-1 py-0.5 font-data">backend/storage/imagenes-ejemplo/{formatoActivo}/</code>.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imagenes.map((imagen) => (
            <div key={imagen.id} className="space-y-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- imagen curada, servida por el proxy autenticado, no un asset estático */}
              <img
                src={`/api/contenido/imagenes-ejemplo/${imagen.id}/archivo`}
                alt="Imagen de ejemplo curada"
                className="h-28 w-full rounded-md border border-border object-cover"
              />
              <button
                type="button"
                onClick={() => alternarMeGusta(imagen)}
                disabled={actualizandoId === imagen.id}
                className={`flex w-full items-center justify-center gap-1 rounded-md border px-2 py-1 text-xs font-medium disabled:opacity-50 ${
                  imagen.meGusta
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border text-slate hover:bg-primary-tint hover:text-primary"
                }`}
              >
                {imagen.meGusta ? "♥ Te gusta" : "♡ Me gusta"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
