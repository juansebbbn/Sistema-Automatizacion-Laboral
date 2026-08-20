"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Badge from "@/components/Badge";
import { CampoTextoLargo, CampoSelect } from "@/components/CamposFormulario";
import type { Candidatura, EventoCandidatura } from "@/lib/tipos";

const TONO_ESTADO: Record<string, "success" | "warning" | "neutral"> = {
  guardada: "neutral",
  postulado: "warning",
  en_proceso: "warning",
  entrevista: "warning",
  oferta_recibida: "success",
  aceptado: "success",
  rechazado: "neutral",
  retirado: "neutral",
};

const ESTADOS = [
  { valor: "guardada", etiqueta: "Guardada" },
  { valor: "postulado", etiqueta: "Postulado" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "entrevista", etiqueta: "Entrevista" },
  { valor: "oferta_recibida", etiqueta: "Oferta recibida" },
  { valor: "rechazado", etiqueta: "Rechazado" },
  { valor: "retirado", etiqueta: "Retirado" },
  { valor: "aceptado", etiqueta: "Aceptado" },
];

const NIVELES_INTERES = [
  { valor: "alto", etiqueta: "Alto" },
  { valor: "medio", etiqueta: "Medio" },
  { valor: "bajo", etiqueta: "Bajo" },
  { valor: "sin_evaluar", etiqueta: "Sin evaluar" },
];

export default function FichaCandidatura({
  candidatura,
  eventos,
}: {
  candidatura: Candidatura;
  eventos: EventoCandidatura[];
}) {
  const router = useRouter();
  const [estado, setEstado] = useState(candidatura.estado);
  const [nivelInteres, setNivelInteres] = useState(candidatura.nivelInteres);
  const [notas, setNotas] = useState(candidatura.notas ?? "");
  const [guardando, setGuardando] = useState(false);

  const [tipoEvento, setTipoEvento] = useState("nota_manual");
  const [detalleEvento, setDetalleEvento] = useState("");
  const [agregandoEvento, setAgregandoEvento] = useState(false);

  async function guardar() {
    setGuardando(true);
    await fetch(`/api/candidaturas/${candidatura.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado, nivelInteres, notas: notas || null }),
    });
    setGuardando(false);
    router.refresh();
  }

  async function agregarEvento(evento: React.FormEvent) {
    evento.preventDefault();
    setAgregandoEvento(true);
    await fetch(`/api/candidaturas/${candidatura.id}/eventos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo: tipoEvento, detalle: detalleEvento || null }),
    });
    setAgregandoEvento(false);
    setDetalleEvento("");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-ink">{candidatura.puesto}</h1>
          <Badge tono={TONO_ESTADO[candidatura.estado] ?? "neutral"}>{candidatura.estado.replace(/_/g, " ")}</Badge>
        </div>
        <p className="text-sm text-slate">{candidatura.empresa}</p>
        {candidatura.urlOferta && (
          <a href={candidatura.urlOferta} target="_blank" rel="noreferrer" className="text-xs text-primary underline">
            Ver oferta original
          </a>
        )}
        <p className="mt-2 font-data text-xs tabular-nums text-slate-soft">
          Score de compatibilidad: {candidatura.scoreCompatibilidad ?? "sin calcular"}
        </p>

        {(candidatura.tipoContacto || candidatura.recomendacionContacto) && (
          <div className="mt-4 rounded-md border border-border bg-neutral-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-soft">Cómo contactar</p>
            <p className="mt-1 text-sm text-ink">
              {candidatura.tipoContacto}
              {candidatura.valorContacto && ` — ${candidatura.valorContacto}`}
            </p>
            {candidatura.recomendacionContacto && (
              <p className="mt-1 text-xs text-slate">{candidatura.recomendacionContacto}</p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Seguimiento</h2>
        <div className="grid grid-cols-2 gap-4">
          <CampoSelect etiqueta="Estado" valor={estado} onCambio={setEstado} opciones={ESTADOS} />
          <CampoSelect etiqueta="Nivel de interés" valor={nivelInteres} onCambio={setNivelInteres} opciones={NIVELES_INTERES} />
        </div>
        <CampoTextoLargo etiqueta="Notas" valor={notas} onCambio={setNotas} filas={3} />
        <button
          onClick={guardar}
          disabled={guardando}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Historial</h2>
        <form onSubmit={agregarEvento} className="flex gap-2">
          <select
            value={tipoEvento}
            onChange={(e) => setTipoEvento(e.target.value)}
            className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
          >
            <option value="postulacion_enviada">Postulación enviada</option>
            <option value="respuesta_recibida">Respuesta recibida</option>
            <option value="entrevista_agendada">Entrevista agendada</option>
            <option value="entrevista_realizada">Entrevista realizada</option>
            <option value="oferta_recibida">Oferta recibida</option>
            <option value="rechazo_recibido">Rechazo recibido</option>
            <option value="nota_manual">Nota manual</option>
          </select>
          <input
            value={detalleEvento}
            onChange={(e) => setDetalleEvento(e.target.value)}
            placeholder="Detalle (opcional)"
            className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={agregandoEvento}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            Agregar
          </button>
        </form>

        {eventos.length === 0 ? (
          <p className="text-sm text-slate-soft">Sin eventos registrados todavía.</p>
        ) : (
          <ul className="space-y-2">
            {eventos.map((evento) => (
              <li key={evento.id} className="border-t border-neutral-100 pt-2 text-sm">
                <span className="font-medium text-ink">{evento.tipo}</span>{" "}
                <span className="font-data text-slate-soft">— {evento.fecha}</span>
                {evento.detalle && <p className="text-slate">{evento.detalle}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
