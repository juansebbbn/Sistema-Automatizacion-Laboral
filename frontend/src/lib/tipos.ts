// Tipos compartidos que reflejan los DTOs del backend (ver documentacion/SPEC.md).
// Se van sumando a medida que se implementa cada módulo (onboarding, auditor, contenido, etc.).

export interface SolicitudLogin {
  email: string;
  password: string;
}

export interface RespuestaLogin {
  token: string;
}

// CAMBIOS.md (19/08/2026): registro público, mismo payload que el login.
export type SolicitudRegistro = SolicitudLogin;

// Refleja PerfilMarcaPersonalRespuesta del backend (documentacion/SPEC.md sección 6.4).
export interface PerfilMarcaPersonal {
  id: string;
  objetivoPrincipal: string | null;
  rolBuscado: string | null;
  industriasInteres: string[] | null;
  modalidad: string | null;
  ubicacion: string | null;
  paisesInteres: string[] | null;
  regionesInteres: string[] | null;
  descripcionUnaFrase: string | null;
  pilaresContenido: string[] | null;
  tono: string | null;
  logrosDestacados: string | null;
  lineaRoja: string | null;
  diferenciador: string | null;
  anecdotaProfesional: string | null;
  valoresNoNegociables: string[] | null;
  tresPalabras: string[] | null;
  referenteProfesional: string | null;
  interesPersonal: string | null;
  primerTrabajoRelevante: string | null;
  percepcionADesmentir: string | null;
  certificacionesEstudios: string | null;
  frecuenciaPosteoSemanal: number | null;
  formatosPreferidos: string[] | null;
  bloquesCompletados: number;
  actualizadoEn: string;
}

// Payloads que espera cada PUT /api/onboarding/perfil/bloque/{n} del backend.
export interface Bloque1Datos {
  objetivoPrincipal: string;
  rolBuscado: string | null;
  industriasInteres: string[];
  modalidad: string | null;
  ubicacion: string | null;
  paisesInteres: string[];
  regionesInteres: string[];
}

export interface Bloque2Datos {
  descripcionUnaFrase: string | null;
  pilaresContenido: string[];
  tono: string | null;
  logrosDestacados: string | null;
  lineaRoja: string | null;
}

export interface Bloque3Datos {
  diferenciador: string | null;
  anecdotaProfesional: string | null;
  valoresNoNegociables: string[];
  tresPalabras: string[];
  referenteProfesional: string | null;
  interesPersonal: string | null;
}

export interface Bloque4Datos {
  primerTrabajoRelevante: string | null;
  percepcionADesmentir: string | null;
  certificacionesEstudios: string | null;
}

export interface Bloque5Datos {
  frecuenciaPosteoSemanal: number | null;
  formatosPreferidos: string[];
}

// Refleja los DTOs de TeoriaControlador (documentacion/SPEC.md sección 11).
export interface ReferenciaBibliografica {
  id: string;
  tipo: string;
  titulo: string;
  autor: string | null;
  anio: number | null;
  tema: string | null;
  descripcionBreve: string | null;
  url: string | null;
}

export interface ConceptoTeorico {
  id: string;
  categoria: string;
  titulo: string;
  resumen: string;
  contenidoExtendido: string | null;
  bibliografia: ReferenciaBibliografica[];
}

// Refleja los DTOs de AuditorControlador (documentacion/SPEC.md sección 7).
export interface AuditoriaSolicitud {
  plataforma: string;
  campo: string;
  contenidoActual: string;
}

export interface AuditoriaRespuesta {
  id: string;
  plataforma: string;
  campo: string;
  contenidoActual: string | null;
  estado: string;
  sugerencia: string | null;
  comentario: string | null;
  fechaAuditoria: string;
}

// Refleja los DTOs de ContenidoControlador (documentacion/SPEC.md sección 8).
export interface FormatoInfo {
  valor: string;
  etiqueta: string;
  descripcion: string;
  visual: boolean;
}

export interface GenerarContenidoSolicitud {
  tema: string;
  formatos: string[];
}

export interface PosteoGenerado {
  id: string;
  tema: string;
  formato: string;
  contenidoGenerado: string;
  guiaVisualGenerada: string | null;
  pasoAutocritica: boolean;
  estado: string;
  creadoEn: string;
}

// Refleja los DTOs de NetworkingControlador (documentacion/SPEC.md sección 10).
export interface ContactoNetworking {
  id: string;
  nombre: string;
  apellido: string | null;
  posicionActual: string | null;
  empresaActual: string | null;
  ubicacion: string | null;
  urlLinkedin: string | null;
  primeraConexion: string | null;
  ultimaInteraccion: string | null;
  nivelPrioridad: string;
  scoreAlineacion: number | null;
  tipoContacto: string | null;
  empresaObjetivo: boolean;
  origenConexion: string | null;
  estadoRelacion: string;
  proximaAccion: string | null;
  fechaRecordatorio: string | null;
  notas: string | null;
  tags: string[] | null;
  actualizadoEn: string;
}

export interface ActualizarContactoDatos {
  nivelPrioridad?: string | null;
  tipoContacto?: string | null;
  empresaObjetivo?: boolean | null;
  origenConexion?: string | null;
  estadoRelacion?: string | null;
  proximaAccion?: string | null;
  fechaRecordatorio?: string | null;
  notas?: string | null;
  tags?: string[] | null;
}

export interface InteraccionNetworking {
  id: string;
  tipo: string;
  fecha: string;
  detalle: string | null;
  creadoEn: string;
}

export interface ResumenImportacion {
  contactosNuevos: number;
  contactosActualizados: number;
  filasIgnoradas: number;
}

// Refleja los DTOs de OfertasControlador y CandidaturaControlador (documentacion/SPEC.md sección 9).
export interface OfertaResultado {
  id: string;
  plataformaOrigen: string | null;
  idExterno: string | null;
  empresa: string | null;
  puesto: string | null;
  descripcion: string | null;
  urlOferta: string | null;
  pais: string | null;
  region: string | null;
  modalidad: string | null;
  rangoSalarial: string | null;
  fechaPublicacion: string | null;
  scoreCompatibilidad: number;
}

export interface KeywordBusqueda {
  id: string;
  keyword: string;
  origen: string | null;
  activa: boolean;
}

export interface AnalizarOfertaDatos {
  texto: string | null;
  url: string | null;
}

export interface AnalisisOferta {
  scoreCompatibilidad: number;
  mensajeReclutador: string;
  tipoContacto: string;
  valorContacto: string;
  recomendacionContacto: string;
}

export interface Candidatura {
  id: string;
  empresa: string;
  puesto: string;
  plataformaOrigen: string | null;
  urlOferta: string | null;
  modalidad: string | null;
  ubicacion: string | null;
  pais: string | null;
  region: string | null;
  rangoSalarial: string | null;
  scoreCompatibilidad: number | null;
  estado: string;
  etapaActual: string | null;
  nivelInteres: string;
  fechaPostulacion: string | null;
  fechaUltimaActualizacion: string;
  fechaProximoPaso: string | null;
  contactoId: string | null;
  tipoContacto: string | null;
  valorContacto: string | null;
  recomendacionContacto: string | null;
  mensajeEnviado: string | null;
  cvVersion: string | null;
  notas: string | null;
}

export interface CrearCandidaturaDatos {
  empresa: string;
  puesto: string;
  plataformaOrigen?: string | null;
  urlOferta?: string | null;
  modalidad?: string | null;
  ubicacion?: string | null;
  pais?: string | null;
  region?: string | null;
  rangoSalarial?: string | null;
  scoreCompatibilidad?: number | null;
  tipoContacto?: string | null;
  valorContacto?: string | null;
  recomendacionContacto?: string | null;
}

export interface ActualizarCandidaturaDatos {
  estado?: string | null;
  etapaActual?: string | null;
  nivelInteres?: string | null;
  fechaPostulacion?: string | null;
  fechaProximoPaso?: string | null;
  contactoId?: string | null;
  mensajeEnviado?: string | null;
  cvVersion?: string | null;
  notas?: string | null;
}

export interface EventoCandidatura {
  id: string;
  tipo: string;
  fecha: string;
  detalle: string | null;
  creadoEn: string;
}
