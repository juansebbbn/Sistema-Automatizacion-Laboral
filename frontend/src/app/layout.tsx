import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Libre_Franklin } from "next/font/google";
import TransicionPagina from "@/components/TransicionPagina";
import "./globals.css";

// Identidad visual "Azul Trayectoria" (CAMBIOS.md, 20/08/2026 — ver documentacion/DISENO.md para
// la paleta y la justificación completa). Tres roles tipográficos, no dos: Libre Franklin para
// títulos/nombres (carácter editorial, no una grotesca genérica tipo Inter), IBM Plex Sans para
// cuerpo y formularios (pensada para productos densos en datos), IBM Plex Mono para cifras
// (scores, fechas, contadores) — refuerza "orientado a datos" sin agregar iconos.
const libreFranklin = Libre_Franklin({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-data",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Marca personal y búsqueda de empleo",
  description: "Copiloto personal de marca profesional, búsqueda de empleo y networking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${libreFranklin.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas">
        <TransicionPagina>{children}</TransicionPagina>
      </body>
    </html>
  );
}
