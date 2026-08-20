// Avatar circular por iniciales (documentacion/DISENO.md — "componentes clave a adaptar"). Sin
// fotos: los contactos de networking vienen del Connections.csv de LinkedIn, que no trae ninguna
// imagen, así que iniciales sobre la tinta del acento es la única opción real, no una elección
// estética de mínimo esfuerzo.
interface Props {
  nombre: string;
  apellido?: string | null;
  tamano?: "sm" | "md";
}

const CLASES_TAMANO: Record<"sm" | "md", string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-12 w-12 text-base",
};

export default function Avatar({ nombre, apellido, tamano = "md" }: Props) {
  const iniciales = `${nombre?.[0] ?? ""}${apellido?.[0] ?? ""}`.toUpperCase() || "?";

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-tint font-display font-semibold text-primary ${CLASES_TAMANO[tamano]}`}
      aria-hidden="true"
    >
      {iniciales}
    </div>
  );
}
