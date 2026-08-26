"use client";

import "leaflet/dist/leaflet.css";
import dynamic from "next/dynamic";

// Leaflet toca "window"/"document" al importarse — sin dynamic import con ssr:false, el render
// de servidor de Next.js explota ("window is not defined"). El propio archivo ya es "use client",
// pero eso no alcanza: Leaflet se ejecuta igual durante el pase de SSR de un client component, así
// que el import en sí tiene que diferirse al browser.
const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });

// Pedido del usuario, 26/08/2026: por ahora el mapa solo se muestra — en una próxima etapa se van
// a cargar marcadores de empresas de software por ciudad (Buenos Aires, Córdoba, Rosario, etc.).
// Centrado en Argentina, sin API key (tiles de OpenStreetMap, gratis).
const CENTRO_ARGENTINA: [number, number] = [-38.4161, -63.6167];

export default function MapaEmpresas() {
  return (
    <div className="h-[600px] w-full overflow-hidden rounded-lg border border-border shadow-sm">
      <MapContainer center={CENTRO_ARGENTINA} zoom={4} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      </MapContainer>
    </div>
  );
}
