"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import { CampoLista, CampoSelect, CampoTexto, CampoTextoLargo } from "@/components/CamposFormulario";
import type { ContactoNetworking, InteraccionNetworking } from "@/lib/tipos";

const TONO_PRIORIDAD: Record<string, "success" | "warning" | "neutral"> = {
  alta: "success",
  media: "warning",
  baja: "neutral",
  sin_evaluar: "neutral",
};

const NIVELES_PRIORIDAD = [
  { valor: "alta", etiqueta: "Alta" },
  { valor: "media", etiqueta: "Media" },
  { valor: "baja", etiqueta: "Baja" },
  { valor: "sin_evaluar", etiqueta: "Sin evaluar" },
];

const ESTADOS_RELACION = [
  { valor: "nueva", etiqueta: "Nueva" },
  { valor: "activa", etiqueta: "Activa" },
  { valor: "en_seguimiento", etiqueta: "En seguimiento" },
  { valor: "inactiva", etiqueta: "Inactiva" },
];

const TIPOS_CONTACTO = [
  { valor: "reclutador", etiqueta: "Reclutador" },
  { valor: "empleado_empresa_objetivo", etiqueta: "Empleado de empresa objetivo" },
  { valor: "colega", etiqueta: "Colega" },
  { valor: "otro", etiqueta: "Otro" },
];

export default function FichaContacto({
  contacto,
  interacciones,
}: {
  contacto: ContactoNetworking;
  interacciones: InteraccionNetworking[];
}) {
  const router = useRouter();

  const [nivelPrioridad, setNivelPrioridad] = useState(contacto.nivelPrioridad);
  const [tipoContacto, setTipoContacto] = useState(contacto.tipoContacto ?? "");
  const [estadoRelacion, setEstadoRelacion] = useState(contacto.estadoRelacion);
  const [proximaAccion, setProximaAccion] = useState(contacto.proximaAccion ?? "");
  const [notas, setNotas] = useState(contacto.notas ?? "");
  const [tags, setTags] = useState<string[]>(contacto.tags ?? []);
  const [guardando, setGuardando] = useState(false);

  const [tipoInteraccion, setTipoInteraccion] = useState("mensaje");
  const [detalleInteraccion, setDetalleInteraccion] = useState("");
  const [agregandoInteraccion, setAgregandoInteraccion] = useState(false);

  const [generandoMensaje, setGenerandoMensaje] = useState(false);
  const [mensajeGenerado, setMensajeGenerado] = useState<string | null>(null);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);

  async function guardarCambios() {
    setGuardando(true);
    await fetch(`/api/networking/contactos/${contacto.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nivelPrioridad, tipoContacto: tipoContacto || null, estadoRelacion, proximaAccion: proximaAccion || null, notas: notas || null, tags }),
    });
    setGuardando(false);
    router.refresh();
  }

  async function agregarInteraccion(evento: React.FormEvent) {
    evento.preventDefault();
    setAgregandoInteraccion(true);
    await fetch(`/api/networking/contactos/${contacto.id}/interacciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo: tipoInteraccion, detalle: detalleInteraccion || null }),
    });
    setAgregandoInteraccion(false);
    setDetalleInteraccion("");
    router.refresh();
  }

  async function generarMensaje() {
    setGenerandoMensaje(true);
    setErrorMensaje(null);
    setMensajeGenerado(null);
    const respuesta = await fetch(`/api/networking/contactos/${contacto.id}/mensaje-reconexion`, { method: "POST" });
    const cuerpo = await respuesta.json();
    setGenerandoMensaje(false);
    if (!respuesta.ok) {
      setErrorMensaje(typeof cuerpo?.error === "string" ? cuerpo.error : "No se pudo generar el mensaje.");
      return;
    }
    setMensajeGenerado(cuerpo.texto as string);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <Avatar nombre={contacto.nombre} apellido={contacto.apellido} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-ink">
                {contacto.nombre} {contacto.apellido ?? ""}
              </h1>
              <Badge tono={TONO_PRIORIDAD[contacto.nivelPrioridad]}>{contacto.nivelPrioridad}</Badge>
            </div>
            <p className="text-sm text-slate">
              {contacto.posicionActual ?? "Posición no especificada"}
              {contacto.empresaActual ? ` en ${contacto.empresaActual}` : ""}
            </p>
            {contacto.urlLinkedin && (
              <a href={contacto.urlLinkedin} target="_blank" rel="noreferrer" className="text-xs text-primary underline">
                Ver perfil en LinkedIn
              </a>
            )}
            <p className="mt-2 font-data text-xs tabular-nums text-slate-soft">
              Score de alineación: {contacto.scoreAlineacion ?? "sin calcular"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Gestión</h2>
        <div className="grid grid-cols-2 gap-4">
          <CampoSelect etiqueta="Prioridad" valor={nivelPrioridad} onCambio={setNivelPrioridad} opciones={NIVELES_PRIORIDAD} />
          <CampoSelect etiqueta="Estado de la relación" valor={estadoRelacion} onCambio={setEstadoRelacion} opciones={ESTADOS_RELACION} />
          <CampoSelect etiqueta="Tipo de contacto" valor={tipoContacto} onCambio={setTipoContacto} opciones={TIPOS_CONTACTO} />
          <CampoTexto etiqueta="Próxima acción" valor={proximaAccion} onCambio={setProximaAccion} />
        </div>
        <CampoLista etiqueta="Tags" valores={tags} onCambio={setTags} />
        <CampoTextoLargo etiqueta="Notas" valor={notas} onCambio={setNotas} filas={3} />
        <button
          onClick={guardarCambios}
          disabled={guardando}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Mensaje de reconexión sugerido</h2>
        <button
          onClick={generarMensaje}
          disabled={generandoMensaje}
          className="rounded-md border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary-tint disabled:opacity-50"
        >
          {generandoMensaje ? "Generando..." : "Generar mensaje"}
        </button>
        {errorMensaje && <p className="text-sm text-red-600">{errorMensaje}</p>}
        {mensajeGenerado && (
          <div className="rounded-md border border-border bg-neutral-50 p-3">
            <p className="whitespace-pre-wrap text-sm text-ink">{mensajeGenerado}</p>
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">Historial de interacciones</h2>
        <form onSubmit={agregarInteraccion} className="flex gap-2">
          <select
            value={tipoInteraccion}
            onChange={(e) => setTipoInteraccion(e.target.value)}
            className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
          >
            <option value="mensaje">Mensaje</option>
            <option value="llamada">Llamada</option>
            <option value="reunion">Reunión</option>
            <option value="comentario">Comentario en post</option>
            <option value="otro">Otro</option>
          </select>
          <input
            value={detalleInteraccion}
            onChange={(e) => setDetalleInteraccion(e.target.value)}
            placeholder="Detalle (opcional)"
            className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={agregandoInteraccion}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            Agregar
          </button>
        </form>

        {interacciones.length === 0 ? (
          <p className="text-sm text-slate-soft">Sin interacciones registradas todavía.</p>
        ) : (
          <ul className="space-y-2">
            {interacciones.map((interaccion) => (
              <li key={interaccion.id} className="border-t border-neutral-100 pt-2 text-sm">
                <span className="font-medium text-ink">{interaccion.tipo}</span>{" "}
                <span className="font-data text-slate-soft">— {interaccion.fecha}</span>
                {interaccion.detalle && <p className="text-slate">{interaccion.detalle}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
