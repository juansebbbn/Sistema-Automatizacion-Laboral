"use client";

import { useEffect, useRef, useState } from "react";

// Celdas tipo Excel, compartidas por las tres tablas de trackers (CAMBIOS.md, 22/08/2026): el
// valor se ve como texto plano y se convierte en input/select al clickearlo — Enter o blur guarda
// (dispara un PATCH del campo puntual contra el tracker correspondiente), Escape cancela sin
// tocar nada. Nunca se pisan los demás campos de la fila: cada guardado manda un body con un solo
// campo, y los servicios del backend ya tratan cada PATCH como "actualizá esto, dejá el resto
// como está" (ver *Servicio.actualizar() de cada tracker).

interface CeldaTextoProps {
  valor: string;
  onGuardar: (valorNuevo: string) => Promise<void> | void;
  placeholder?: string;
  tipo?: "text" | "date" | "url" | "number";
  multilinea?: boolean;
  /** Si está vacío no se guarda (revierte al valor anterior) — para campos que el backend no
   *  acepta en blanco (empresa, puesto, nombre, título). */
  requerido?: boolean;
  claseHover?: string;
  claseTexto?: string;
}

export function CeldaTexto({
  valor,
  onGuardar,
  placeholder,
  tipo = "text",
  multilinea = false,
  requerido = false,
  claseHover = "hover:bg-primary-tint",
  claseTexto = "",
}: CeldaTextoProps) {
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState(valor);
  const [guardando, setGuardando] = useState(false);
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editando) {
      ref.current?.focus();
      ref.current?.select();
    }
  }, [editando]);

  // `borrador` solo se resiembra desde `valor` al ENTRAR en edición (acá abajo, en
  // empezarEdicion), no vía efecto en cada render — evita el patrón de "setState sincrónico
  // dentro de un efecto" que el linter de hooks rechaza, y de paso es más correcto: mientras no
  // se está editando no hace falta que `borrador` seguir al prop en absoluto, solo al entrar.
  function empezarEdicion() {
    setBorrador(valor);
    setEditando(true);
  }

  async function confirmar() {
    setEditando(false);
    if (requerido && borrador.trim() === "") {
      setBorrador(valor);
      return;
    }
    if (borrador === valor) return;
    setGuardando(true);
    await onGuardar(borrador);
    setGuardando(false);
  }

  function cancelar() {
    setBorrador(valor);
    setEditando(false);
  }

  if (editando) {
    if (multilinea) {
      return (
        <textarea
          ref={ref as React.RefObject<HTMLTextAreaElement>}
          rows={2}
          value={borrador}
          onChange={(e) => setBorrador(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              cancelar();
            }
          }}
          className="w-full rounded border border-primary bg-white px-1.5 py-1 text-sm outline-none"
        />
      );
    }
    return (
      <input
        ref={ref as React.RefObject<HTMLInputElement>}
        type={tipo}
        value={borrador}
        onChange={(e) => setBorrador(e.target.value)}
        onBlur={confirmar}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            cancelar();
          }
          if (e.key === "Enter") {
            e.preventDefault();
            confirmar();
          }
        }}
        className="w-full rounded border border-primary bg-white px-1.5 py-1 text-sm outline-none"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={empezarEdicion}
      disabled={guardando}
      className={`block w-full truncate rounded px-1.5 py-1 text-left transition-colors disabled:opacity-50 ${claseHover} ${claseTexto}`}
    >
      {valor ? valor : <span className="text-slate-soft">{placeholder ?? "—"}</span>}
    </button>
  );
}

interface CeldaSelectProps {
  valor: string;
  opciones: { valor: string; etiqueta: string }[];
  onGuardar: (valorNuevo: string) => Promise<void> | void;
  claseHover?: string;
}

export function CeldaSelect({ valor, opciones, onGuardar, claseHover = "hover:bg-primary-tint" }: CeldaSelectProps) {
  const [guardando, setGuardando] = useState(false);

  return (
    <select
      value={valor}
      disabled={guardando}
      onChange={async (e) => {
        setGuardando(true);
        await onGuardar(e.target.value);
        setGuardando(false);
      }}
      className={`w-full rounded border-none bg-transparent px-1.5 py-1 text-sm transition-colors disabled:opacity-50 ${claseHover}`}
    >
      {opciones.map((o) => (
        <option key={o.valor} value={o.valor}>
          {o.etiqueta}
        </option>
      ))}
    </select>
  );
}
