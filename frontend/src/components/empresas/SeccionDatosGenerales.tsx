"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ActualizarEmpresaDatos, Empresa, ResearchJobRespuesta, ResultadoResearch } from "@/lib/tipos";
import CampoEditableEmpresa from "./CampoEditableEmpresa";
import { aplicarValoresResearch, campoAActualizarDatos, camposDesdeEmpresa, type CamposEditablesEmpresa } from "./camposEmpresa";

const INTERVALO_POLLING_MS = 2500;

type FaseResearch = "idle" | "buscando" | "listo" | "error";

/**
 * Datos generales editables + botón "Actualizar research". El refresco de research NUNCA
 * pisa los campos solo — igual que en el alta, el usuario tiene que revisar y aplicar los
 * valores nuevos (botón aparte) y después guardar, como pide el principio del módulo.
 */
export default function SeccionDatosGenerales({ empresa }: { empresa: Empresa }) {
  const router = useRouter();
  const [campos, setCampos] = useState<CamposEditablesEmpresa>(() => camposDesdeEmpresa(empresa));
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  const [faseResearch, setFaseResearch] = useState<FaseResearch>("idle");
  const [resultado, setResultado] = useState<ResultadoResearch | null>(null);
  const [errorResearch, setErrorResearch] = useState<string | null>(null);
  const intervaloRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervaloRef.current) window.clearInterval(intervaloRef.current);
    };
  }, []);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorGuardar(null);
    setGuardando(true);

    const datos: ActualizarEmpresaDatos = campoAActualizarDatos(campos);
    const respuesta = await fetch(`/api/empresas/${empresa.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    setGuardando(false);

    if (!respuesta.ok) {
      setErrorGuardar("No se pudieron guardar los cambios — probá de nuevo.");
      return;
    }
    router.refresh();
  }

  async function actualizarResearch() {
    setErrorResearch(null);
    setResultado(null);
    setFaseResearch("buscando");

    const respuesta = await fetch(`/api/empresas/${empresa.id}/research`, { method: "POST" });
    if (!respuesta.ok) {
      setErrorResearch("No se pudo iniciar el research — probá de nuevo.");
      setFaseResearch("error");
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
      setErrorResearch(job.error ?? "El research falló — probá de nuevo.");
      setFaseResearch("error");
      return;
    }

    setResultado(job.resultado);
    setFaseResearch("listo");
    // Trae fechaUltimoResearch y las noticias del snapshot recién guardado (SeccionNoticias las lee del server).
    router.refresh();
  }

  function aplicarResultado() {
    if (!resultado) return;
    setCampos((c) => aplicarValoresResearch(c, resultado.datos));
  }

  return (
    <div className="space-y-4 rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">Datos generales</h2>
        <button
          type="button"
          onClick={actualizarResearch}
          disabled={faseResearch === "buscando"}
          className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-slate hover:bg-primary-tint disabled:opacity-50"
        >
          {faseResearch === "buscando" ? "Investigando..." : "Actualizar research"}
        </button>
      </div>

      {faseResearch === "error" && <p className="text-sm text-red-600">{errorResearch}</p>}

      {faseResearch === "listo" && resultado && (
        <div className="space-y-2 rounded-md border border-primary/30 bg-primary-tint p-3 text-sm">
          <p className="text-ink">
            Se encontró información nueva — revisala abajo (los campos con badge) y aplicá los
            valores que quieras antes de guardar.
          </p>
          <button
            type="button"
            onClick={aplicarResultado}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-dark"
          >
            Aplicar valores encontrados a los campos
          </button>
        </div>
      )}

      <form onSubmit={guardar} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoEditableEmpresa
            etiqueta="Razón social"
            valor={campos.razonSocial}
            onCambio={(v) => setCampos((c) => ({ ...c, razonSocial: v }))}
            campoResearch={resultado?.datos.razonSocial}
            requerido
          />
          <CampoEditableEmpresa etiqueta="CUIT" valor={campos.cuit} onCambio={(v) => setCampos((c) => ({ ...c, cuit: v }))} />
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
        {errorGuardar && <p className="text-sm text-red-600">{errorGuardar}</p>}
        <button
          type="submit"
          disabled={guardando}
          className="rounded-md bg-success px-4 py-2 text-sm font-medium text-white hover:bg-success-dark disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </div>
  );
}
