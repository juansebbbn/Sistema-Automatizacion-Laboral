"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ResumenImportacion } from "@/lib/tipos";

// Sube el Connections.csv exportado por el propio usuario desde LinkedIn (RESEARCH.md sección
// 6.8) — el sistema nunca lo descarga ni lo pide por su cuenta, solo procesa lo que se sube acá.
export default function FormularioImportarCsv() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumen, setResumen] = useState<ResumenImportacion | null>(null);

  async function subir(evento: React.FormEvent) {
    evento.preventDefault();
    const archivo = inputRef.current?.files?.[0];
    if (!archivo) return;

    setError(null);
    setResumen(null);
    setSubiendo(true);

    const formulario = new FormData();
    formulario.set("archivo", archivo);

    const respuesta = await fetch("/api/networking/importar", { method: "POST", body: formulario });
    const cuerpo = await respuesta.json();
    setSubiendo(false);

    if (!respuesta.ok) {
      setError(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo importar el archivo.");
      return;
    }

    setResumen(cuerpo as ResumenImportacion);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  return (
    <form onSubmit={subir} className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div>
        <label className="block text-sm font-medium text-neutral-700">Connections.csv de LinkedIn</label>
        <p className="text-xs text-neutral-500">
          Configuración y privacidad → Privacidad de datos → &quot;Obtener una copia de tus
          datos&quot; → Conexiones. LinkedIn te lo manda por email.
        </p>
        <input ref={inputRef} type="file" accept=".csv" required className="mt-2 text-sm" />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {resumen && (
        <p className="text-sm text-green-700">
          {resumen.contactosNuevos} contactos nuevos, {resumen.contactosActualizados} actualizados.
        </p>
      )}

      <button
        type="submit"
        disabled={subiendo}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {subiendo ? "Importando..." : "Importar"}
      </button>
    </form>
  );
}
