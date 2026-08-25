import type { CampoResearch } from "@/lib/tipos";
import BadgeConfianza from "./BadgeConfianza";

interface Props {
  etiqueta: string;
  valor: string;
  onCambio: (valor: string) => void;
  campoResearch?: CampoResearch;
  requerido?: boolean;
}

/** Un campo de texto editable — con badge de confianza y fuente al lado si viene de un research. */
export default function CampoEditableEmpresa({ etiqueta, valor, onCambio, campoResearch, requerido }: Props) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <label className="block text-xs font-medium text-ink">
          {etiqueta}
          {requerido ? " *" : ""}
        </label>
        {campoResearch && <BadgeConfianza confianza={campoResearch.confianza} />}
      </div>
      <input
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        required={requerido}
        className="w-full"
      />
      {campoResearch?.fuente && (
        <p className="truncate text-xs text-slate-soft">
          Fuente:{" "}
          <a href={campoResearch.fuente} target="_blank" rel="noreferrer" className="text-primary hover:underline">
            {campoResearch.fuente}
          </a>
        </p>
      )}
    </div>
  );
}
