"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CampoLista, CampoSelect, CampoTexto, CampoTextoLargo } from "@/components/CamposFormulario";
import type { ContactoNetworking, InteraccionNetworking } from "@/lib/tipos";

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
      <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-neutral-900">
          {contacto.nombre} {contacto.apellido ?? ""}
        </h1>
        <p className="text-sm text-neutral-600">
          {contacto.posicionActual ?? "Posición no especificada"}
          {contacto.empresaActual ? ` en ${contacto.empresaActual}` : ""}
        </p>
        {contacto.urlLinkedin && (
          <a href={contacto.urlLinkedin} target="_blank" rel="noreferrer" className="text-xs text-neutral-500 underline">
            Ver perfil en LinkedIn
          </a>
        )}
        <p className="mt-2 text-xs text-neutral-500">
          Score de alineación: {contacto.scoreAlineacion ?? "sin calcular"}
        </p>
      </div>

      <div className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-neutral-900">Gestión</h2>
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
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>

      <div className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-neutral-900">Mensaje de reconexión sugerido</h2>
        <button
          onClick={generarMensaje}
          disabled={generandoMensaje}
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-50"
        >
          {generandoMensaje ? "Generando..." : "Generar mensaje"}
        </button>
        {errorMensaje && <p className="text-sm text-red-600">{errorMensaje}</p>}
        {mensajeGenerado && (
          <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3">
            <p className="whitespace-pre-wrap text-sm text-neutral-800">{mensajeGenerado}</p>
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-neutral-900">Historial de interacciones</h2>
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
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            Agregar
          </button>
        </form>

        {interacciones.length === 0 ? (
          <p className="text-sm text-neutral-400">Sin interacciones registradas todavía.</p>
        ) : (
          <ul className="space-y-2">
            {interacciones.map((interaccion) => (
              <li key={interaccion.id} className="border-t border-neutral-100 pt-2 text-sm">
                <span className="font-medium text-neutral-800">{interaccion.tipo}</span>{" "}
                <span className="text-neutral-500">— {interaccion.fecha}</span>
                {interaccion.detalle && <p className="text-neutral-600">{interaccion.detalle}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
