"use client";

// Primitivas de formulario genéricas, sin lógica de negocio de ningún módulo en particular —
// las usan el wizard de onboarding (SPEC.md sección 6.2) y el generador de contenido (sección 8.4).

const CLASE_LABEL = "block text-sm font-medium text-ink";
const CLASE_INPUT =
  "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

interface PropsCampoTexto {
  etiqueta: string;
  valor: string;
  onCambio: (valor: string) => void;
  placeholder?: string;
  ayuda?: string;
}

export function CampoTexto({ etiqueta, valor, onCambio, placeholder, ayuda }: PropsCampoTexto) {
  return (
    <div className="space-y-1">
      <label className={CLASE_LABEL}>{etiqueta}</label>
      {ayuda && <p className="text-xs text-slate-soft">{ayuda}</p>}
      <input
        type="text"
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        placeholder={placeholder}
        className={CLASE_INPUT}
      />
    </div>
  );
}

interface PropsCampoTextoLargo extends PropsCampoTexto {
  filas?: number;
}

export function CampoTextoLargo({ etiqueta, valor, onCambio, placeholder, ayuda, filas = 4 }: PropsCampoTextoLargo) {
  return (
    <div className="space-y-1">
      <label className={CLASE_LABEL}>{etiqueta}</label>
      {ayuda && <p className="text-xs text-slate-soft">{ayuda}</p>}
      <textarea
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        placeholder={placeholder}
        rows={filas}
        className={CLASE_INPUT}
      />
    </div>
  );
}

interface PropsCampoLista {
  etiqueta: string;
  valores: string[];
  onCambio: (valores: string[]) => void;
  placeholder?: string;
  ayuda?: string;
}

/** Lista simple separada por comas — alcanza para no meter una librería de tags en el MVP. */
export function CampoLista({ etiqueta, valores, onCambio, placeholder, ayuda }: PropsCampoLista) {
  return (
    <div className="space-y-1">
      <label className={CLASE_LABEL}>{etiqueta}</label>
      <p className="text-xs text-slate-soft">{ayuda ?? "Separá cada ítem con una coma."}</p>
      <input
        type="text"
        value={valores.join(", ")}
        onChange={(e) =>
          onCambio(
            e.target.value
              .split(",")
              .map((v) => v.trim())
              .filter((v) => v.length > 0)
          )
        }
        placeholder={placeholder}
        className={CLASE_INPUT}
      />
    </div>
  );
}

interface PropsCampoSelect {
  etiqueta: string;
  valor: string;
  onCambio: (valor: string) => void;
  opciones: { valor: string; etiqueta: string }[];
}

export function CampoSelect({ etiqueta, valor, onCambio, opciones }: PropsCampoSelect) {
  return (
    <div className="space-y-1">
      <label className={CLASE_LABEL}>{etiqueta}</label>
      <select value={valor} onChange={(e) => onCambio(e.target.value)} className={CLASE_INPUT}>
        <option value="">Sin definir</option>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
    </div>
  );
}

interface PropsCampoCheckboxGroup {
  etiqueta: string;
  seleccionados: string[];
  onCambio: (seleccionados: string[]) => void;
  opciones: { valor: string; etiqueta: string }[];
  ayuda?: string;
  // Permiten a un llamador puntual (ej. el selector de formatos de Contenido, que necesita chips
  // más grandes en grilla en vez del flex-wrap compacto de siempre) pisar la distribución sin
  // afectar al resto de los usos de este campo compartido (onboarding, etc.).
  classNameContenedor?: string;
  classNameOpcion?: string;
}

const CLASE_CONTENEDOR_OPCIONES_DEFECTO = "flex flex-wrap gap-3 pt-1";
const CLASE_OPCION_DEFECTO =
  "flex items-center gap-2 rounded-md border border-neutral-300 px-3 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30";

export function CampoCheckboxGroup({
  etiqueta,
  seleccionados,
  onCambio,
  opciones,
  ayuda,
  classNameContenedor = CLASE_CONTENEDOR_OPCIONES_DEFECTO,
  classNameOpcion = CLASE_OPCION_DEFECTO,
}: PropsCampoCheckboxGroup) {
  function alternar(valor: string) {
    if (seleccionados.includes(valor)) {
      onCambio(seleccionados.filter((v) => v !== valor));
    } else {
      onCambio([...seleccionados, valor]);
    }
  }

  return (
    <div className="space-y-1">
      <label className={CLASE_LABEL}>{etiqueta}</label>
      {ayuda && <p className="text-xs text-slate-soft">{ayuda}</p>}
      <div className={classNameContenedor}>
        {opciones.map((opcion) => (
          <label key={opcion.valor} className={classNameOpcion}>
            <input
              type="checkbox"
              checked={seleccionados.includes(opcion.valor)}
              onChange={() => alternar(opcion.valor)}
              className="sr-only"
            />
            {opcion.etiqueta}
          </label>
        ))}
      </div>
    </div>
  );
}
