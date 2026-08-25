"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { CrearEmpresaDatos, Empresa, ResearchJobRespuesta, ResultadoResearch } from "@/lib/tipos";
import CampoEditableEmpresa from "./CampoEditableEmpresa";
import { CAMPOS_VACIOS, type CamposEditablesEmpresa } from "./camposEmpresa";

type Modo = "ia" | "manual";
type FaseIa = "input" | "buscando" | "listo" | "error";

const INTERVALO_POLLING_MS = 2500;

/**
 * Pantalla 1 del módulo "Empresas": research automático (con confirmación manual antes de
 * guardar — el research nunca escribe la empresa directo) o carga 100% manual, para el caso en
 * que el research no encuentre nada útil (criterio de aceptación del módulo).
 */
export default function FormularioNuevaEmpresa() {
  const router = useRouter();
  const [modo, setModo] = useState<Modo>("ia");
  const [faseIa, setFaseIa] = useState<FaseIa>("input");
  const [nombreEmpresa, setNombreEmpresa] = useState("");
  const [urlOpcional, setUrlOpcional] = useState("");
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoResearch | null>(null);
  const [campos, setCampos] = useState<CamposEditablesEmpresa>(CAMPOS_VACIOS);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const intervaloRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervaloRef.current) window.clearInterval(intervaloRef.current);
    };
  }, []);

  function cambiarModo(nuevoModo: Modo) {
    setModo(nuevoModo);
    setFaseIa("input");
    setErrorBusqueda(null);
    setResultado(null);
    setCampos(CAMPOS_VACIOS);
    if (intervaloRef.current) {
      window.clearInterval(intervaloRef.current);
      intervaloRef.current = null;
    }
  }

  async function iniciarResearch(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorBusqueda(null);
    setFaseIa("buscando");

    const respuesta = await fetch("/api/empresas/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombreEmpresa: nombreEmpresa.trim(), urlOpcional: urlOpcional.trim() || null }),
    });

    if (!respuesta.ok) {
      setErrorBusqueda("No se pudo iniciar el research — probá de nuevo.");
      setFaseIa("input");
      return;
    }

    const job: ResearchJobRespuesta = await respuesta.json();
    intervaloRef.current = window.setInterval(() => consultarJob(job.jobId), INTERVALO_POLLING_MS);
  }

  async function consultarJob(jobId: string) {
    const respuesta = await fetch(`/api/empresas/research/${jobId}`, { cache: "no-store" });
    if (!respuesta.ok) return;
    const job: ResearchJobRespuesta = await respuesta.json();
    if (job.estado === "PENDING") return;

    if (intervaloRef.current) {
      window.clearInterval(intervaloRef.current);
      intervaloRef.current = null;
    }

    if (job.estado === "ERROR" || !job.resultado) {
      setErrorBusqueda(job.error ?? "El research falló — probá de nuevo.");
      setFaseIa("error");
      return;
    }

    const r = job.resultado;
    setResultado(r);
    setCampos({
      razonSocial: r.datos.razonSocial.valor ?? nombreEmpresa,
      cuit: "",
      sitioWeb: r.datos.sitioWeb.valor ?? "",
      rubro: r.datos.rubro.valor ?? "",
      tamanioEstimado: r.datos.tamanioEstimado.valor ?? "",
      ubicacion: r.datos.ubicacion.valor ?? "",
      facturacionEstimada: r.datos.facturacionEstimada.valor ?? "",
      empleadosEstimado: r.datos.empleadosEstimado.valor ?? "",
      linkedinUrl: r.datos.linkedinUrl.valor ?? "",
    });
    setFaseIa("listo");
  }

  function reintentar() {
    setFaseIa("input");
    setErrorBusqueda(null);
    setResultado(null);
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorGuardar(null);
    setGuardando(true);

    const datos: CrearEmpresaDatos = {
      razonSocial: campos.razonSocial.trim(),
      cuit: campos.cuit.trim() || null,
      sitioWeb: campos.sitioWeb.trim() || null,
      rubro: campos.rubro.trim() || null,
      tamanioEstimado: campos.tamanioEstimado.trim() || null,
      ubicacion: campos.ubicacion.trim() || null,
      facturacionEstimada: campos.facturacionEstimada.trim() || null,
      empleadosEstimado: campos.empleadosEstimado.trim() || null,
      linkedinUrl: campos.linkedinUrl.trim() || null,
      researchSnapshotId: resultado?.researchSnapshotId ?? null,
    };

    const respuesta = await fetch("/api/empresas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setErrorGuardar("No se pudo guardar la empresa — probá de nuevo.");
      return;
    }
    const nueva: Empresa = await respuesta.json();
    router.push(`/empresas/${nueva.id}`);
  }

  const mostrarFormularioDatos = modo === "manual" || (modo === "ia" && faseIa === "listo");

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => cambiarModo("ia")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            modo === "ia" ? "bg-primary text-white" : "border border-border text-slate hover:bg-primary-tint"
          }`}
        >
          Investigar con IA
        </button>
        <button
          type="button"
          onClick={() => cambiarModo("manual")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            modo === "manual" ? "bg-primary text-white" : "border border-border text-slate hover:bg-primary-tint"
          }`}
        >
          Cargar a mano
        </button>
      </div>

      {modo === "ia" && faseIa === "input" && (
        <form onSubmit={iniciarResearch} className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">Nombre de la empresa *</label>
            <input
              value={nombreEmpresa}
              onChange={(e) => setNombreEmpresa(e.target.value)}
              required
              placeholder="Ej: Mercado Libre"
              className="w-full"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink">URL de referencia (opcional)</label>
            <input
              value={urlOpcional}
              onChange={(e) => setUrlOpcional(e.target.value)}
              placeholder="https://..."
              className="w-full"
            />
          </div>
          {errorBusqueda && <p className="text-sm text-red-600">{errorBusqueda}</p>}
          <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
            Investigar
          </button>
        </form>
      )}

      {modo === "ia" && faseIa === "buscando" && (
        <div className="rounded-lg border border-dashed border-border bg-white p-8 text-center text-sm text-slate-soft">
          Investigando &quot;{nombreEmpresa}&quot;... esto puede tardar unos segundos, Claude está
          buscando en la web.
        </div>
      )}

      {modo === "ia" && faseIa === "error" && (
        <div className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p>{errorBusqueda}</p>
          <button type="button" onClick={reintentar} className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium hover:bg-red-100">
            Volver a intentar
          </button>
        </div>
      )}

      {mostrarFormularioDatos && (
        <form onSubmit={guardar} className="space-y-6">
          <div className="space-y-3 rounded-lg border border-border bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-ink">
              {modo === "ia" ? "Revisá y confirmá los datos encontrados" : "Datos de la empresa"}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CampoEditableEmpresa
                etiqueta="Razón social"
                valor={campos.razonSocial}
                onCambio={(v) => setCampos((c) => ({ ...c, razonSocial: v }))}
                campoResearch={resultado?.datos.razonSocial}
                requerido
              />
              <CampoEditableEmpresa
                etiqueta="CUIT"
                valor={campos.cuit}
                onCambio={(v) => setCampos((c) => ({ ...c, cuit: v }))}
              />
              <CampoEditableEmpresa
                etiqueta="Rubro"
                valor={campos.rubro}
                onCambio={(v) => setCampos((c) => ({ ...c, rubro: v }))}
                campoResearch={resultado?.datos.rubro}
              />
              <CampoEditableEmpresa
                etiqueta="Tamaño estimado"
                valor={campos.tamanioEstimado}
                onCambio={(v) => setCampos((c) => ({ ...c, tamanioEstimado: v }))}
                campoResearch={resultado?.datos.tamanioEstimado}
              />
              <CampoEditableEmpresa
                etiqueta="Ubicación"
                valor={campos.ubicacion}
                onCambio={(v) => setCampos((c) => ({ ...c, ubicacion: v }))}
                campoResearch={resultado?.datos.ubicacion}
              />
              <CampoEditableEmpresa
                etiqueta="Facturación estimada"
                valor={campos.facturacionEstimada}
                onCambio={(v) => setCampos((c) => ({ ...c, facturacionEstimada: v }))}
                campoResearch={resultado?.datos.facturacionEstimada}
              />
              <CampoEditableEmpresa
                etiqueta="Empleados estimado"
                valor={campos.empleadosEstimado}
                onCambio={(v) => setCampos((c) => ({ ...c, empleadosEstimado: v }))}
                campoResearch={resultado?.datos.empleadosEstimado}
              />
              <CampoEditableEmpresa
                etiqueta="Sitio web"
                valor={campos.sitioWeb}
                onCambio={(v) => setCampos((c) => ({ ...c, sitioWeb: v }))}
                campoResearch={resultado?.datos.sitioWeb}
              />
              <CampoEditableEmpresa
                etiqueta="LinkedIn"
                valor={campos.linkedinUrl}
                onCambio={(v) => setCampos((c) => ({ ...c, linkedinUrl: v }))}
                campoResearch={resultado?.datos.linkedinUrl}
              />
            </div>
          </div>

          {resultado && resultado.datos.noticiasRecientes.length > 0 && (
            <div className="space-y-2 rounded-lg border border-border bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-ink">Noticias recientes encontradas</h2>
              <ul className="space-y-3">
                {resultado.datos.noticiasRecientes.map((noticia, i) => (
                  <li key={i} className="text-sm">
                    <a href={noticia.url ?? undefined} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                      {noticia.titulo}
                    </a>
                    {noticia.fecha && <span className="ml-2 text-xs text-slate-soft">{noticia.fecha}</span>}
                    {noticia.resumen && <p className="mt-0.5 text-slate">{noticia.resumen}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {resultado && resultado.datos.contactosSugeridos.length > 0 && (
            <div className="space-y-2 rounded-lg border border-border bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-ink">Contactos sugeridos</h2>
              <p className="text-xs text-slate-soft">
                Encontrados públicamente en relación a la empresa — vas a poder agregarlos como
                contacto desde el detalle, después de guardar.
              </p>
              <ul className="space-y-1">
                {resultado.datos.contactosSugeridos.map((c, i) => (
                  <li key={i} className="text-sm text-ink">
                    {c.nombre}
                    {c.cargo && <span className="text-slate"> — {c.cargo}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {errorGuardar && <p className="text-sm text-red-600">{errorGuardar}</p>}

          <button
            type="submit"
            disabled={guardando}
            className="rounded-md bg-success px-4 py-2 text-sm font-medium text-white hover:bg-success-dark disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar empresa"}
          </button>
        </form>
      )}
    </div>
  );
}
