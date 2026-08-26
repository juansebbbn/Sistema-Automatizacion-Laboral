"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import IndicadorProgreso from "@/components/IndicadorProgreso";
import {
  CampoCheckboxGroup,
  CampoLista,
  CampoSelect,
  CampoTexto,
  CampoTextoLargo,
} from "@/components/CamposFormulario";
import type {
  Bloque1Datos,
  Bloque2Datos,
  Bloque3Datos,
  Bloque4Datos,
  Bloque5Datos,
  PerfilMarcaPersonal,
} from "@/lib/tipos";

const ETIQUETAS_BLOQUES = ["Objetivo", "Marca personal", "Personalidad", "Trayectoria", "Ritmo y formato"];

const MODALIDADES = [
  { valor: "remoto", etiqueta: "Remoto" },
  { valor: "hibrido", etiqueta: "Híbrido" },
  { valor: "presencial", etiqueta: "Presencial" },
];

const REGIONES = [
  { valor: "latam", etiqueta: "LATAM" },
  { valor: "europa", etiqueta: "Europa" },
  { valor: "norteamerica", etiqueta: "Norteamérica" },
  { valor: "asia", etiqueta: "Asia" },
  { valor: "global", etiqueta: "Global / remoto" },
];

const TONOS = [
  { valor: "casual", etiqueta: "Cercano y casual" },
  { valor: "formal", etiqueta: "Profesional formal" },
  { valor: "tecnico", etiqueta: "Técnico y directo" },
  { valor: "inspiracional", etiqueta: "Inspiracional" },
];

// Catálogo de formatos de contenido — documentacion/SPEC.md sección 8.4.
const FORMATOS_CONTENIDO = [
  { valor: "meme", etiqueta: "Meme" },
  { valor: "infografia", etiqueta: "Infografía" },
  { valor: "carrusel", etiqueta: "Carrusel" },
  { valor: "texto_simple", etiqueta: "Texto simple" },
  { valor: "encuesta", etiqueta: "Encuesta" },
  { valor: "cita_visual", etiqueta: "Cita visual" },
  { valor: "lista_tips", etiqueta: "Lista / tips" },
  { valor: "comparacion", etiqueta: "Comparación" },
  { valor: "caso_real", etiqueta: "Caso real" },
];

interface EstadoOnboarding {
  objetivoPrincipal: string;
  rolBuscado: string;
  industriasInteres: string[];
  modalidad: string;
  ubicacion: string;
  paisesInteres: string[];
  regionesInteres: string[];
  descripcionUnaFrase: string;
  pilaresContenido: string[];
  tono: string;
  logrosDestacados: string;
  lineaRoja: string;
  diferenciador: string;
  anecdotaProfesional: string;
  valoresNoNegociables: string[];
  tresPalabras: string[];
  referenteProfesional: string;
  interesPersonal: string;
  primerTrabajoRelevante: string;
  percepcionADesmentir: string;
  certificacionesEstudios: string;
  frecuenciaPosteoSemanal: string;
  formatosPreferidos: string[];
}

function estadoInicial(perfil: PerfilMarcaPersonal | null): EstadoOnboarding {
  return {
    objetivoPrincipal: perfil?.objetivoPrincipal ?? "",
    rolBuscado: perfil?.rolBuscado ?? "",
    industriasInteres: perfil?.industriasInteres ?? [],
    modalidad: perfil?.modalidad ?? "",
    ubicacion: perfil?.ubicacion ?? "",
    paisesInteres: perfil?.paisesInteres ?? [],
    regionesInteres: perfil?.regionesInteres ?? [],
    descripcionUnaFrase: perfil?.descripcionUnaFrase ?? "",
    pilaresContenido: perfil?.pilaresContenido ?? [],
    tono: perfil?.tono ?? "",
    logrosDestacados: perfil?.logrosDestacados ?? "",
    lineaRoja: perfil?.lineaRoja ?? "",
    diferenciador: perfil?.diferenciador ?? "",
    anecdotaProfesional: perfil?.anecdotaProfesional ?? "",
    valoresNoNegociables: perfil?.valoresNoNegociables ?? [],
    tresPalabras: perfil?.tresPalabras ?? [],
    referenteProfesional: perfil?.referenteProfesional ?? "",
    interesPersonal: perfil?.interesPersonal ?? "",
    primerTrabajoRelevante: perfil?.primerTrabajoRelevante ?? "",
    percepcionADesmentir: perfil?.percepcionADesmentir ?? "",
    certificacionesEstudios: perfil?.certificacionesEstudios ?? "",
    frecuenciaPosteoSemanal: perfil?.frecuenciaPosteoSemanal?.toString() ?? "",
    formatosPreferidos: perfil?.formatosPreferidos ?? [],
  };
}

export default function AsistenteOnboarding({ perfilInicial }: { perfilInicial: PerfilMarcaPersonal | null }) {
  const router = useRouter();
  const perfilYaCompleto = perfilInicial !== null && perfilInicial.bloquesCompletados >= 5;
  const [estado, setEstado] = useState<EstadoOnboarding>(() => estadoInicial(perfilInicial));
  const [pasoActual, setPasoActual] = useState(
    perfilInicial && !perfilYaCompleto ? Math.min(perfilInicial.bloquesCompletados + 1, 5) : 1
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completado, setCompletado] = useState(false);
  // Pedido puntual: si el perfil ya está completo, al entrar a "Primeros pasos" no hay que
  // arrancar directo en el formulario del bloque 5 (lo que hacía `pasoActual` de arriba antes de
  // este cambio) — primero se avisa "perfil completado" y se ofrece la opción de recorrerlo para
  // editarlo, arrancando el recorrido siempre desde el bloque 1.
  const [revisando, setRevisando] = useState(!perfilYaCompleto);

  function actualizar<C extends keyof EstadoOnboarding>(campo: C, valor: EstadoOnboarding[C]) {
    setEstado((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function payloadDelBloqueActual(): Bloque1Datos | Bloque2Datos | Bloque3Datos | Bloque4Datos | Bloque5Datos {
    switch (pasoActual) {
      case 1:
        return {
          objetivoPrincipal: estado.objetivoPrincipal,
          rolBuscado: estado.rolBuscado || null,
          industriasInteres: estado.industriasInteres,
          modalidad: estado.modalidad || null,
          ubicacion: estado.ubicacion || null,
          paisesInteres: estado.paisesInteres,
          regionesInteres: estado.regionesInteres,
        } satisfies Bloque1Datos;
      case 2:
        return {
          descripcionUnaFrase: estado.descripcionUnaFrase || null,
          pilaresContenido: estado.pilaresContenido,
          tono: estado.tono || null,
          logrosDestacados: estado.logrosDestacados || null,
          lineaRoja: estado.lineaRoja || null,
        } satisfies Bloque2Datos;
      case 3:
        return {
          diferenciador: estado.diferenciador || null,
          anecdotaProfesional: estado.anecdotaProfesional || null,
          valoresNoNegociables: estado.valoresNoNegociables,
          tresPalabras: estado.tresPalabras,
          referenteProfesional: estado.referenteProfesional || null,
          interesPersonal: estado.interesPersonal || null,
        } satisfies Bloque3Datos;
      case 4:
        return {
          primerTrabajoRelevante: estado.primerTrabajoRelevante || null,
          percepcionADesmentir: estado.percepcionADesmentir || null,
          certificacionesEstudios: estado.certificacionesEstudios || null,
        } satisfies Bloque4Datos;
      default:
        return {
          frecuenciaPosteoSemanal: estado.frecuenciaPosteoSemanal ? Number(estado.frecuenciaPosteoSemanal) : null,
          formatosPreferidos: estado.formatosPreferidos,
        } satisfies Bloque5Datos;
    }
  }

  async function guardarYAvanzar() {
    setError(null);
    setGuardando(true);

    const respuesta = await fetch(`/api/onboarding/perfil/bloque/${pasoActual}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloadDelBloqueActual()),
    });

    setGuardando(false);

    if (!respuesta.ok) {
      const cuerpo = await respuesta.json().catch(() => null);
      const primerError =
        cuerpo && typeof cuerpo === "object" ? Object.values(cuerpo)[0] : null;
      setError(
        typeof primerError === "string"
          ? primerError
          : "No se pudo guardar este bloque. Revisá los datos e intentá de nuevo."
      );
      return;
    }

    if (pasoActual < 5) {
      setPasoActual(pasoActual + 1);
    } else {
      setCompletado(true);
    }
  }

  if (completado || (perfilYaCompleto && !revisando)) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-lg border border-border bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-ink">Perfil de marca personal completado</h2>
        <p className="text-slate">
          Este perfil ya se usa como contexto para el resto del sistema. Podés recorrerlo de nuevo
          cuando quieras para revisar o editar cualquier respuesta.
        </p>
        <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
          <button
            onClick={() => {
              setPasoActual(1);
              setCompletado(false);
              setRevisando(true);
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
          >
            Revisar y editar mi perfil
          </button>
          <button
            onClick={() => router.push("/perfil")}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-primary-tint"
          >
            Continuar al auditor de perfil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      {pasoActual === 1 && (
        <div className="rounded-lg border-2 border-primary bg-neutral-50 p-5">
          <p className="text-sm leading-relaxed text-ink">
            <strong>Esta sección es la base de todo el sistema.</strong> Cada mensaje, cada
            posteo y cada priorización que el sistema genere de acá en adelante se construye a
            partir de lo que respondas ahora. No hay atajos: cuanto más honesto, específico y
            pensado sea lo que escribas, mejor y más auténtico va a ser el resultado — y cuanto
            más genéricas sean las respuestas, más genérico (y menos útil) va a ser todo lo que
            el sistema te ofrezca después. Tomate el tiempo que necesites.
          </p>
          <Link
            href="/onboarding/que-hacer-vs-que-no-hacer"
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            Qué hacer vs qué no hacer →
          </Link>
        </div>
      )}

      <IndicadorProgreso pasos={5} pasoActual={pasoActual} etiquetas={ETIQUETAS_BLOQUES} />

      <div className="space-y-5 rounded-lg border border-border bg-white p-6 shadow-sm">
        {pasoActual === 1 && (
          <>
            <h2 className="text-lg font-semibold text-ink">Bloque 1 — Objetivo</h2>
            <CampoTextoLargo
              etiqueta="¿Cuál es tu objetivo principal ahora mismo?"
              valor={estado.objetivoPrincipal}
              onCambio={(v) => actualizar("objetivoPrincipal", v)}
              placeholder="Buscar empleo activamente, estar abierto a oportunidades, posicionarte como referente..."
              filas={2}
            />
            <CampoTexto
              etiqueta="¿Qué tipo de rol/puesto estás buscando?"
              valor={estado.rolBuscado}
              onCambio={(v) => actualizar("rolBuscado", v)}
              placeholder="Ej: Backend Engineer Senior"
            />
            <CampoLista
              etiqueta="¿Qué industrias o tipos de empresa te interesan?"
              valores={estado.industriasInteres}
              onCambio={(v) => actualizar("industriasInteres", v)}
              placeholder="Fintech, SaaS B2B, ONGs..."
            />
            <CampoSelect
              etiqueta="Modalidad"
              valor={estado.modalidad}
              onCambio={(v) => actualizar("modalidad", v)}
              opciones={MODALIDADES}
            />
            <CampoTexto
              etiqueta="Ubicación / zona horaria"
              valor={estado.ubicacion}
              onCambio={(v) => actualizar("ubicacion", v)}
            />
            <CampoLista
              etiqueta="Países de interés"
              valores={estado.paisesInteres}
              onCambio={(v) => actualizar("paisesInteres", v)}
              placeholder="Argentina, España..."
            />
            <CampoCheckboxGroup
              etiqueta="Regiones de interés"
              seleccionados={estado.regionesInteres}
              onCambio={(v) => actualizar("regionesInteres", v)}
              opciones={REGIONES}
            />
          </>
        )}

        {pasoActual === 2 && (
          <>
            <h2 className="text-lg font-semibold text-ink">Bloque 2 — Marca personal</h2>
            <CampoTextoLargo
              etiqueta="En una frase, ¿cómo te gustaría que te describa alguien que ve tu perfil por primera vez?"
              valor={estado.descripcionUnaFrase}
              onCambio={(v) => actualizar("descripcionUnaFrase", v)}
              filas={2}
            />
            <CampoLista
              etiqueta="Pilares de contenido (3-5 temas dentro de los que te sentís cómodo hablando)"
              valores={estado.pilaresContenido}
              onCambio={(v) => actualizar("pilaresContenido", v)}
            />
            <CampoSelect etiqueta="Tono" valor={estado.tono} onCambio={(v) => actualizar("tono", v)} opciones={TONOS} />
            <CampoTextoLargo
              etiqueta="¿Tenés logros, proyectos o números concretos que quieras destacar?"
              valor={estado.logrosDestacados}
              onCambio={(v) => actualizar("logrosDestacados", v)}
            />
            <CampoTextoLargo
              etiqueta="¿Hay algo que definitivamente NO querés que el sistema publique o mencione en tu nombre? (línea roja)"
              valor={estado.lineaRoja}
              onCambio={(v) => actualizar("lineaRoja", v)}
              filas={2}
            />
          </>
        )}

        {pasoActual === 3 && (
          <>
            <h2 className="text-lg font-semibold text-ink">Bloque 3 — Personalidad y voz auténtica</h2>
            <CampoTextoLargo
              etiqueta="¿Qué te distingue de otros profesionales con un perfil técnico similar al tuyo?"
              valor={estado.diferenciador}
              onCambio={(v) => actualizar("diferenciador", v)}
            />
            <CampoTextoLargo
              etiqueta="Contame brevemente un desafío o proyecto profesional que te haya marcado"
              valor={estado.anecdotaProfesional}
              onCambio={(v) => actualizar("anecdotaProfesional", v)}
            />
            <CampoLista
              etiqueta="Valores no negociables en cómo te comunicás"
              valores={estado.valoresNoNegociables}
              onCambio={(v) => actualizar("valoresNoNegociables", v)}
              placeholder="Honestidad técnica, calidad sobre velocidad, mentoría..."
            />
            <CampoLista
              etiqueta="3 palabras que te describan profesionalmente"
              valores={estado.tresPalabras}
              onCambio={(v) => actualizar("tresPalabras", v)}
            />
            <CampoTexto
              etiqueta="¿A qué profesional de tu área admirás o seguís, y por qué?"
              valor={estado.referenteProfesional}
              onCambio={(v) => actualizar("referenteProfesional", v)}
            />
            <CampoTextoLargo
              etiqueta="¿Algún interés, hobby o costado personal que te gustaría mostrar? (opcional)"
              valor={estado.interesPersonal}
              onCambio={(v) => actualizar("interesPersonal", v)}
              filas={2}
            />
          </>
        )}

        {pasoActual === 4 && (
          <>
            <h2 className="text-lg font-semibold text-ink">Bloque 4 — Trayectoria y contexto</h2>
            <CampoTextoLargo
              etiqueta="¿Cuál fue tu primer trabajo o proyecto realmente relevante, y qué aprendiste de él?"
              valor={estado.primerTrabajoRelevante}
              onCambio={(v) => actualizar("primerTrabajoRelevante", v)}
            />
            <CampoTextoLargo
              etiqueta="¿Hay algo que la gente suele asumir mal sobre vos o tu campo, que te gustaría desmentir?"
              valor={estado.percepcionADesmentir}
              onCambio={(v) => actualizar("percepcionADesmentir", v)}
            />
            <CampoTextoLargo
              etiqueta="¿Certificaciones, estudios o cursos en curso que quieras que el sistema tenga en cuenta?"
              valor={estado.certificacionesEstudios}
              onCambio={(v) => actualizar("certificacionesEstudios", v)}
              filas={2}
            />
          </>
        )}

        {pasoActual === 5 && (
          <>
            <h2 className="text-lg font-semibold text-ink">Bloque 5 — Ritmo y formato</h2>
            <CampoTexto
              etiqueta="¿Cuántas veces por semana te gustaría postear, de forma realista?"
              valor={estado.frecuenciaPosteoSemanal}
              onCambio={(v) => actualizar("frecuenciaPosteoSemanal", v.replace(/[^0-9]/g, ""))}
              placeholder="Ej: 2"
            />
            <CampoCheckboxGroup
              etiqueta="Formatos de contenido de partida"
              seleccionados={estado.formatosPreferidos}
              onCambio={(v) => actualizar("formatosPreferidos", v)}
              opciones={FORMATOS_CONTENIDO}
              ayuda="Podés ajustar el formato en cada generación puntual — esto solo precarga tu preferencia."
            />
          </>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setPasoActual((p) => Math.max(1, p - 1))}
            disabled={pasoActual === 1 || guardando}
            className="text-sm text-slate-soft hover:text-ink disabled:opacity-0"
          >
            Volver
          </button>
          <button
            onClick={guardarYAvanzar}
            disabled={guardando || (pasoActual === 1 && estado.objetivoPrincipal.trim() === "")}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {guardando ? "Guardando..." : pasoActual === 5 ? "Finalizar" : "Guardar y continuar"}
          </button>
        </div>
      </div>
    </div>
  );
}
