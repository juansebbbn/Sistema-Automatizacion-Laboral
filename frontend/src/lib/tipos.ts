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

// Refactor del generador de contenido (CAMBIOS.md, 21/08/2026): prompt sugerido desde un video de
// YouTube + biblioteca de imágenes de ejemplo — carpeta compartida en disco que cura el
// desarrollador, sin upload desde la app; cada usuario marca su propia preferencia ("me gusta").
export interface PromptYoutubeRespuesta {
  prompt: string;
  fuente: "transcripcion" | "metadata";
  tituloVideo: string;
}

export interface ImagenEjemplo {
  id: string;
  formato: string;
  mediaType: string;
  meGusta: boolean;
  contador: number;
  creadoEn: string;
}

// Refleja los DTOs de NetworkingControlador (documentacion/SPEC.md sección 10).
// Tracker 1 — Contactos (CAMBIOS.md, 20/08/2026). Refleja com.proyecto.trackers.contactos.
export type EtapaContacto = "objetivo" | "contactado" | "en_conversacion" | "activo" | "dormido";

export interface Contacto {
  id: string;
  nombre: string;
  contexto: string | null;
  empresa: string | null;
  relacion: string | null;
  etapa: EtapaContacto;
  ultimoContacto: string | null;
  proximaAccion: string | null;
  proximaAccionFecha: string | null;
  canalPreferido: string | null;
  notas: string | null;
  urlLinkedin: string | null;
  scoreAlineacion: number | null;
  tags: string[] | null;
  actualizadoEn: string;
}

export interface CrearContactoDatos {
  nombre: string;
  contexto?: string | null;
  empresa?: string | null;
  relacion?: string | null;
  etapa?: string | null;
  ultimoContacto?: string | null;
  proximaAccion?: string | null;
  proximaAccionFecha?: string | null;
  canalPreferido?: string | null;
  notas?: string | null;
  tags?: string[] | null;
}

export type ActualizarContactoDatos = Partial<CrearContactoDatos>;

export interface InteraccionContacto {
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

// Alta manual de una keyword propia (CAMBIOS.md, 21/08/2026) — origen "manual" la distingue de las generadas por IA.
export interface CrearKeywordDatos {
  keyword: string;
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

// Tracker 2 — Candidaturas laborales (CAMBIOS.md, 20/08/2026). Refleja com.proyecto.trackers.candidaturas.
export type EtapaCandidatura = "aplicado" | "primera_entrevista" | "tecnica" | "final" | "oferta" | "rechazo";

export interface Candidatura {
  id: string;
  empresa: string;
  puesto: string;
  fuente: string | null;
  etapa: EtapaCandidatura;
  fechaAplicacion: string | null;
  proximaAccion: string | null;
  proximaAccionFecha: string | null;
  salarioRango: string | null;
  urlOferta: string | null;
  contactoId: string | null;
  contactoNombre: string | null;
  notas: string | null;
  scoreCompatibilidad: number | null;
  tipoContacto: string | null;
  valorContacto: string | null;
  recomendacionContacto: string | null;
  actualizadoEn: string;
}

export interface CrearCandidaturaDatos {
  empresa: string;
  puesto: string;
  fuente?: string | null;
  etapa?: string | null;
  fechaAplicacion?: string | null;
  proximaAccion?: string | null;
  proximaAccionFecha?: string | null;
  salarioRango?: string | null;
  urlOferta?: string | null;
  contactoId?: string | null;
  notas?: string | null;
  scoreCompatibilidad?: number | null;
  tipoContacto?: string | null;
  valorContacto?: string | null;
  recomendacionContacto?: string | null;
}

export type ActualizarCandidaturaDatos = Partial<CrearCandidaturaDatos>;

export interface ResumenCandidaturas {
  total: number;
  activas: number;
  tasaAvancePorcentaje: number;
}

export interface EventoCandidatura {
  id: string;
  tipo: string;
  fecha: string;
  detalle: string | null;
  creadoEn: string;
}

// Tracker 3 — Contenido que posteamos (CAMBIOS.md, 20/08/2026). Refleja com.proyecto.trackers.contenido.
export type EstadoItemContenido = "idea" | "borrador" | "en_revision" | "programado" | "publicado";

export interface ItemContenido {
  id: string;
  titulo: string;
  plataforma: string | null;
  estado: EstadoItemContenido;
  formato: string | null;
  fechaProgramada: string | null;
  fechaPublicada: string | null;
  urlPublicado: string | null;
  notasBorrador: string | null;
  contactoId: string | null;
  contactoNombre: string | null;
  actualizadoEn: string;
}

export interface CrearItemContenidoDatos {
  titulo: string;
  plataforma?: string | null;
  estado?: string | null;
  formato?: string | null;
  fechaProgramada?: string | null;
  fechaPublicada?: string | null;
  urlPublicado?: string | null;
  notasBorrador?: string | null;
  contactoId?: string | null;
}

export type ActualizarItemContenidoDatos = Partial<CrearItemContenidoDatos>;

// Refleja UsuarioActualResponse del backend (GET /api/auth/yo) — datos de cuenta del usuario logueado.
export interface UsuarioActual {
  email: string;
  creadoEn: string;
}

// Módulo "Empresas": research automático con Claude + CRM básico. Refleja los DTOs de
// com.proyecto.empresas.
export interface Empresa {
  id: string;
  razonSocial: string;
  cuit: string | null;
  sitioWeb: string | null;
  rubro: string | null;
  tamanioEstimado: string | null;
  ubicacion: string | null;
  facturacionEstimada: string | null;
  empleadosEstimado: string | null;
  linkedinUrl: string | null;
  fechaUltimoResearch: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface NoticiaEmpresa {
  titulo: string;
  fecha: string | null;
  url: string | null;
  resumen: string | null;
}

export interface ContactoEmpresa {
  id: string;
  nombre: string;
  cargo: string | null;
  email: string | null;
  telefono: string | null;
  linkedinUrl: string | null;
  creadoEn: string;
}

export type TipoInteraccionEmpresa = "LLAMADA" | "EMAIL" | "REUNION" | "NOTA";

export interface InteraccionEmpresa {
  id: string;
  contactoId: string | null;
  contactoNombre: string | null;
  tipo: TipoInteraccionEmpresa;
  fecha: string;
  responsable: string;
  resumen: string;
  proximoPaso: string | null;
  fechaProximoPaso: string | null;
  creadoEn: string;
}

export interface EmpresaDetalle extends Empresa {
  contactos: ContactoEmpresa[];
  interacciones: InteraccionEmpresa[];
  noticiasRecientes: NoticiaEmpresa[];
}

export interface PaginaEmpresas {
  contenido: Empresa[];
  pagina: number;
  tamanioPagina: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface CrearEmpresaDatos {
  razonSocial: string;
  cuit?: string | null;
  sitioWeb?: string | null;
  rubro?: string | null;
  tamanioEstimado?: string | null;
  ubicacion?: string | null;
  facturacionEstimada?: string | null;
  empleadosEstimado?: string | null;
  linkedinUrl?: string | null;
  researchSnapshotId?: string | null;
}

export type ActualizarEmpresaDatos = Partial<Omit<CrearEmpresaDatos, "researchSnapshotId">>;

export interface CrearContactoEmpresaDatos {
  nombre: string;
  cargo?: string | null;
  email?: string | null;
  telefono?: string | null;
  linkedinUrl?: string | null;
}

export interface CrearInteraccionEmpresaDatos {
  contactoId?: string | null;
  tipo: TipoInteraccionEmpresa;
  fecha?: string | null;
  responsable?: string | null;
  resumen: string;
  proximoPaso?: string | null;
  fechaProximoPaso?: string | null;
}

// Research: cada campo investigado trae su procedencia — "confianza" es null si "valor" es null
// (regla anti-alucinación, ver EmpresaResearchEjecutor en el backend).
export interface CampoResearch {
  valor: string | null;
  fuente: string | null;
  confianza: "alta" | "media" | null;
}

export interface ContactoSugeridoResearch {
  nombre: string;
  cargo: string | null;
  fuenteUrl: string | null;
}

export interface DatosResearchEmpresa {
  razonSocial: CampoResearch;
  rubro: CampoResearch;
  tamanioEstimado: CampoResearch;
  ubicacion: CampoResearch;
  facturacionEstimada: CampoResearch;
  empleadosEstimado: CampoResearch;
  sitioWeb: CampoResearch;
  linkedinUrl: CampoResearch;
  noticiasRecientes: NoticiaEmpresa[];
  contactosSugeridos: ContactoSugeridoResearch[];
}

export interface FuenteConsultada {
  url: string;
  titulo: string | null;
}

export interface ResultadoResearch {
  researchSnapshotId: string;
  datos: DatosResearchEmpresa;
  fuentesConsultadas: FuenteConsultada[];
}

export type EstadoResearchJob = "PENDING" | "COMPLETADO" | "ERROR";

export interface ResearchJobRespuesta {
  jobId: string;
  estado: EstadoResearchJob;
  resultado: ResultadoResearch | null;
  error: string | null;
}

export interface ResearchSolicitud {
  nombreEmpresa: string;
  urlOpcional?: string | null;
}
