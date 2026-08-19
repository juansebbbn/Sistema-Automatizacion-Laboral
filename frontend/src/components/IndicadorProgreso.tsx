// Barra segmentada de pasos (documentacion/SPEC.md sección 6.3: "<IndicadorProgreso pasos={5}
// pasoActual={n} />"). Diseño por defecto, sin imagen de referencia todavía — se armó como
// componente aislado para poder reemplazar el estilo visual fácilmente el día que llegue esa
// referencia, sin tocar el wizard que lo usa.

interface Props {
  pasos: number;
  pasoActual: number;
  /** Nombre corto debajo de cada segmento (SPEC.md sección 6.3). Opcional: sin esto, solo se ve el número. */
  etiquetas?: string[];
}

type EstadoPaso = "pendiente" | "activo" | "completado";

function estadoDePaso(numeroPaso: number, pasoActual: number): EstadoPaso {
  if (numeroPaso < pasoActual) return "completado";
  if (numeroPaso === pasoActual) return "activo";
  return "pendiente";
}

const ESTILOS_CIRCULO: Record<EstadoPaso, string> = {
  pendiente: "border-neutral-300 bg-white text-neutral-400",
  activo: "border-neutral-900 bg-neutral-900 text-white",
  completado: "border-neutral-900 bg-neutral-900 text-white",
};

const ESTILOS_LINEA: Record<EstadoPaso, string> = {
  pendiente: "bg-neutral-200",
  activo: "bg-neutral-200",
  completado: "bg-neutral-900",
};

export default function IndicadorProgreso({ pasos, pasoActual, etiquetas }: Props) {
  const numerosPaso = Array.from({ length: pasos }, (_, indice) => indice + 1);

  return (
    <ol className="flex w-full items-start">
      {numerosPaso.map((numeroPaso, indice) => {
        const estado = estadoDePaso(numeroPaso, pasoActual);
        const esUltimo = indice === numerosPaso.length - 1;

        return (
          <li key={numeroPaso} className="flex flex-1 flex-col items-center last:flex-none">
            <div className="flex w-full items-center">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium ${ESTILOS_CIRCULO[estado]}`}
                aria-current={estado === "activo" ? "step" : undefined}
              >
                {estado === "completado" ? "✓" : numeroPaso}
              </div>
              {!esUltimo && (
                <div className={`mx-1 h-0.5 flex-1 ${ESTILOS_LINEA[estado]}`} aria-hidden="true" />
              )}
            </div>
            {etiquetas?.[indice] && (
              <span
                className={`mt-2 max-w-[6rem] text-center text-xs ${
                  estado === "pendiente" ? "text-neutral-400" : "text-neutral-800"
                }`}
              >
                {etiquetas[indice]}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
