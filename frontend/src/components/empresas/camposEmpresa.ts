import type { ActualizarEmpresaDatos, DatosResearchEmpresa, Empresa } from "@/lib/tipos";

/** Los 9 campos editables de una empresa — compartido entre el alta (research/manual) y la edición en el detalle. */
export interface CamposEditablesEmpresa {
  razonSocial: string;
  cuit: string;
  sitioWeb: string;
  rubro: string;
  tamanioEstimado: string;
  ubicacion: string;
  facturacionEstimada: string;
  empleadosEstimado: string;
  linkedinUrl: string;
}

export const CAMPOS_VACIOS: CamposEditablesEmpresa = {
  razonSocial: "",
  cuit: "",
  sitioWeb: "",
  rubro: "",
  tamanioEstimado: "",
  ubicacion: "",
  facturacionEstimada: "",
  empleadosEstimado: "",
  linkedinUrl: "",
};

export function camposDesdeEmpresa(empresa: Empresa): CamposEditablesEmpresa {
  return {
    razonSocial: empresa.razonSocial,
    cuit: empresa.cuit ?? "",
    sitioWeb: empresa.sitioWeb ?? "",
    rubro: empresa.rubro ?? "",
    tamanioEstimado: empresa.tamanioEstimado ?? "",
    ubicacion: empresa.ubicacion ?? "",
    facturacionEstimada: empresa.facturacionEstimada ?? "",
    empleadosEstimado: empresa.empleadosEstimado ?? "",
    linkedinUrl: empresa.linkedinUrl ?? "",
  };
}

/** Solo pisa los campos que el research SÍ encontró — deja el resto de "campos" tal cual estaba. */
export function aplicarValoresResearch(campos: CamposEditablesEmpresa, datos: DatosResearchEmpresa): CamposEditablesEmpresa {
  return {
    ...campos,
    razonSocial: datos.razonSocial.valor ?? campos.razonSocial,
    sitioWeb: datos.sitioWeb.valor ?? campos.sitioWeb,
    rubro: datos.rubro.valor ?? campos.rubro,
    tamanioEstimado: datos.tamanioEstimado.valor ?? campos.tamanioEstimado,
    ubicacion: datos.ubicacion.valor ?? campos.ubicacion,
    facturacionEstimada: datos.facturacionEstimada.valor ?? campos.facturacionEstimada,
    empleadosEstimado: datos.empleadosEstimado.valor ?? campos.empleadosEstimado,
    linkedinUrl: datos.linkedinUrl.valor ?? campos.linkedinUrl,
  };
}

export function campoAActualizarDatos(campos: CamposEditablesEmpresa): ActualizarEmpresaDatos {
  return {
    razonSocial: campos.razonSocial.trim(),
    cuit: campos.cuit.trim() || null,
    sitioWeb: campos.sitioWeb.trim() || null,
    rubro: campos.rubro.trim() || null,
    tamanioEstimado: campos.tamanioEstimado.trim() || null,
    ubicacion: campos.ubicacion.trim() || null,
    facturacionEstimada: campos.facturacionEstimada.trim() || null,
    empleadosEstimado: campos.empleadosEstimado.trim() || null,
    linkedinUrl: campos.linkedinUrl.trim() || null,
  };
}
