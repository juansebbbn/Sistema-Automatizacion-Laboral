// Badge de estado (documentacion/DISENO.md — "componentes clave a adaptar"). Los colores
// semánticos (success/warning/neutro) están separados a propósito del azul de marca: un badge
// nunca usa "primary", porque mezclar el acento de marca con el color de estado le saca
// significado a ambos (ver DISENO.md, sección de principios).
type Tono = "success" | "warning" | "neutral";

const CLASES_TONO: Record<Tono, string> = {
  success: "bg-success-tint text-success",
  warning: "bg-amber-tint text-amber",
  neutral: "bg-neutral-100 text-slate-soft",
};

interface Props {
  tono: Tono;
  children: React.ReactNode;
}

export default function Badge({ tono, children }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${CLASES_TONO[tono]}`}
    >
      {children}
    </span>
  );
}
