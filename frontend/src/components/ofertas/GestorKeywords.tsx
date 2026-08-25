"use client";

import { useState } from "react";
import PanelKeywords from "./PanelKeywords";
import type { KeywordBusqueda } from "@/lib/tipos";

// Estado y fetches de keywords (movido desde PanelBusquedaOfertas.tsx en el refactor de /ofertas:
// el manejo completo de keywords pasó a vivir en su propia página, /ofertas/keywords). PanelKeywords
// en sí no cambió — sigue siendo un componente controlado que solo recibe callbacks.
export default function GestorKeywords({ keywordsIniciales }: { keywordsIniciales: KeywordBusqueda[] }) {
  const [keywords, setKeywords] = useState(keywordsIniciales);

  async function generarKeywords(): Promise<string | null> {
    const respuesta = await fetch("/api/ofertas/keywords/generar", { method: "POST" });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) {
      return typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudieron generar las keywords.";
    }
    setKeywords(cuerpo as KeywordBusqueda[]);
    return null;
  }

  async function agregarKeywordManual(keyword: string): Promise<string | null> {
    const respuesta = await fetch("/api/ofertas/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword }),
    });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) {
      return typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo agregar la keyword.";
    }
    setKeywords(cuerpo as KeywordBusqueda[]);
    return null;
  }

  async function eliminarKeywordManual(id: string) {
    const respuesta = await fetch(`/api/ofertas/keywords/${id}`, { method: "DELETE" });
    if (respuesta.ok) {
      setKeywords((actual) => actual.filter((k) => k.id !== id));
    }
  }

  return (
    <PanelKeywords
      keywords={keywords}
      onGenerar={generarKeywords}
      onAgregarManual={agregarKeywordManual}
      onEliminarManual={eliminarKeywordManual}
    />
  );
}
