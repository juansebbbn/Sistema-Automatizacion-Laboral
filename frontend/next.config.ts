import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El repo ya tiene su propio CLAUDE.md en la raíz (ver documentacion/SPEC.md sección 0) que
  // cubre convenciones de todo el monorepo — se desactiva la generación automática de
  // AGENTS.md/CLAUDE.md acá adentro para no tener dos archivos de instrucciones compitiendo.
  agentRules: false,
};

export default nextConfig;
