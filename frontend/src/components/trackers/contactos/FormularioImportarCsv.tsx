"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ResumenImportacion } from "@/lib/tipos";

// Importar el "Connections.csv" que exporta LinkedIn (SPEC.md sección 10.1) — los contactos
// importados entran directo en etapa "contactado" (ContactoServicio.importarCsv, backend).
export default function FormularioImportarCsv() {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [importando, setImportando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumen, setResumen] = useState<ResumenImportacion | null>(null);

  async function importar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setResumen(null);
    setImportando(true);

    const formulario = new FormData(evento.currentTarget);
    const respuesta = await fetch("/api/trackers/contactos/importar", {
      method: "POST",
      body: formulario,
    });
    setImportando(false);

    if (!respuesta.ok) {
      setError("No se pudo importar el archivo. Verificá que sea el CSV de conexiones de LinkedIn.");
      return;
    }
    setResumen(await respuesta.json());
    (evento.target as HTMLFormElement).reset();
    router.refresh();
  }

  if (!abierto) {
    return (
      <button
        onClick={() => setAbierto(true)}
        className="rounded-md border border-border bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-primary-tint"
      >
        Importar CSV de LinkedIn
      </button>
    );
  }

  return (
    <form onSubmit={importar} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Importar conexiones de LinkedIn</h2>
        <button type="button" onClick={() => setAbierto(false)} className="text-xs text-slate-soft hover:text-primary">
          Cancelar
        </button>
      </div>
      <p className="text-xs text-slate-soft">
        LinkedIn → Configuración → Obtener una copia de tus datos → Conexiones. El archivo se llama Connections.csv.
      </p>
      <input type="file" name="archivo" accept=".csv" required />

      {error && <p className="text-sm text-red-600">{error}</p>}
      {resumen && (
        <p className="rounded-md bg-success-tint px-3 py-2 text-xs text-success">
          {resumen.contactosNuevos} nuevos, {resumen.contactosActualizados} actualizados, {resumen.filasIgnoradas} filas ignoradas.
        </p>
      )}

      <button
        type="submit"
        disabled={importando}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
      >
        {importando ? "Importando..." : "Importar"}
      </button>
    </form>
  );
}
