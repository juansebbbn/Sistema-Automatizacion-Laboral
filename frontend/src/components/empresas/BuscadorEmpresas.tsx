"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

/** Búsqueda por razón social — actualiza el query param "busqueda" de /empresas (server component, sin fetch propio). */
export default function BuscadorEmpresas({ busquedaInicial }: { busquedaInicial: string }) {
  const router = useRouter();
  const [valor, setValor] = useState(busquedaInicial);

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const parametros = new URLSearchParams();
    if (valor.trim()) parametros.set("busqueda", valor.trim());
    router.push(`/empresas${parametros.toString() ? `?${parametros.toString()}` : ""}`);
  }

  return (
    <form onSubmit={buscar} className="flex gap-2">
      <input
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        placeholder="Buscar por razón social..."
        className="max-w-xs"
      />
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-slate hover:bg-primary-tint">
        Buscar
      </button>
    </form>
  );
}
