// Badge visual de confianza de un dato investigado — verde "alta", amarillo "media", o gris
// "sin dato" cuando Claude no encontró nada (nunca inventa un valor, ver EmpresaResearchEjecutor
// en el backend) para que quede claro que el campo está vacío a propósito, no por un bug.
export default function BadgeConfianza({ confianza }: { confianza: "alta" | "media" | null }) {
  if (confianza === "alta") {
    return (
      <span className="rounded-full bg-success-tint px-2 py-0.5 text-[10px] font-medium text-success">
        confianza alta
      </span>
    );
  }
  if (confianza === "media") {
    return (
      <span className="rounded-full bg-amber-tint px-2 py-0.5 text-[10px] font-medium text-amber">
        confianza media
      </span>
    );
  }
  return (
    <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-slate-soft">
      sin dato — completalo vos
    </span>
  );
}
