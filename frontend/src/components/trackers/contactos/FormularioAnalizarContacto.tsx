"use client";

import { useState } from "react";
import type { AnalisisPerfil, TextoGenerado } from "@/lib/tipos";

// Dos formas de IA sobre contactos que no estaban conectadas a ninguna pantalla (CAMBIOS.md,
// 27/08/2026): analizar un perfil de LinkedIn pegado a mano (nunca se hace fetch ni scraping,
// principio rector) y la guía de búsqueda (POST /api/trackers/contactos/guia-busqueda, ya
// implementada en el backend desde la sesión de networking pero sin usar en el frontend). Un
// toggle de pestañas en vez de dos tarjetas juntas, mismo patrón que el modo texto/link de
// FormularioAnalisis en Ofertas.
export default function FormularioAnalizarContacto() {
  const [pestaña, setPestaña] = useState<"perfil" | "guia">("perfil");

  return (
    <div className="space-y-4">
      <div className="flex gap-2 text-xs">
        <button
          type="button"
          onClick={() => setPestaña("perfil")}
          className={`rounded-full px-3 py-1 ${pestaña === "perfil" ? "bg-primary text-white" : "border border-neutral-300 text-slate"}`}
        >
          Analizar un perfil
        </button>
        <button
          type="button"
          onClick={() => setPestaña("guia")}
          className={`rounded-full px-3 py-1 ${pestaña === "guia" ? "bg-primary text-white" : "border border-neutral-300 text-slate"}`}
        >
          Guía de búsqueda
        </button>
      </div>

      {pestaña === "perfil" ? <FormularioAnalisisPerfil /> : <FormularioGuiaBusqueda />}
    </div>
  );
}

function FormularioAnalisisPerfil() {
  const [texto, setTexto] = useState("");
  const [analizando, setAnalizando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<AnalisisPerfil | null>(null);

  async function analizar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setResultado(null);
    setAnalizando(true);

    const respuesta = await fetch("/api/trackers/contactos/analizar-perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto }),
    });
    const cuerpo = await respuesta.json();
    setAnalizando(false);

    if (!respuesta.ok) {
      setError(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo analizar el perfil.");
      return;
    }
    setResultado(cuerpo as AnalisisPerfil);
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <p className="text-xs text-slate-soft">
        Pegá el texto del perfil de LinkedIn de la persona que querés evaluar — nunca se hace
        fetch ni scraping, solo se analiza lo que pegás.
      </p>

      <form onSubmit={analizar} className="space-y-3">
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={6}
          placeholder="Pegá acá el texto del perfil..."
          className="w-full"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={analizando || texto.trim() === ""}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {analizando ? "Analizando..." : "Analizar"}
        </button>
      </form>

      {resultado && (
        <div className="space-y-2 rounded-md border border-border bg-neutral-50 p-3">
          <p className="text-sm font-medium text-ink">
            Score de compatibilidad: {resultado.scoreCompatibilidad}
          </p>
          <div>
            <p className="text-xs font-medium text-slate-soft">Por qué vale la pena</p>
            <p className="text-sm text-ink">{resultado.porQueValeLaPena}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-soft">Cómo abordarlo</p>
            <p className="text-sm text-ink">{resultado.comoAbordarlo}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-soft">Mensaje de apertura sugerido</p>
            <p className="whitespace-pre-wrap text-sm text-ink">{resultado.mensajeApertura}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function FormularioGuiaBusqueda() {
  const [contexto, setContexto] = useState("");
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<TextoGenerado | null>(null);

  async function generar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setResultado(null);
    setGenerando(true);

    const respuesta = await fetch("/api/trackers/contactos/guia-busqueda", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contexto }),
    });
    const cuerpo = await respuesta.json();
    setGenerando(false);

    if (!respuesta.ok) {
      setError(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo generar la guía.");
      return;
    }
    setResultado(cuerpo as TextoGenerado);
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
      <p className="text-xs text-slate-soft">
        Contá a quién querés encontrar — Claude sugiere términos para que busques vos mismo en la
        barra de búsqueda de LinkedIn, nunca busca nada por su cuenta.
      </p>

      <form onSubmit={generar} className="space-y-3">
        <textarea
          value={contexto}
          onChange={(e) => setContexto(e.target.value)}
          rows={3}
          placeholder="Ej: gente de RRHH en fintechs de Buenos Aires..."
          className="w-full"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={generando || contexto.trim() === ""}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {generando ? "Generando..." : "Generar guía"}
        </button>
      </form>

      {resultado && (
        <div className="rounded-md border border-border bg-neutral-50 p-3">
          <p className="whitespace-pre-wrap text-sm text-ink">{resultado.texto}</p>
        </div>
      )}
    </div>
  );
}
