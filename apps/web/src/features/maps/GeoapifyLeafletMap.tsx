import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { webEnv } from "@/config/env";

export interface GeoapifyLeafletMapProps {
  center?: [number, number];
  zoom?: number;
  className?: string;
}

/**
 * Reusable Leaflet map shell configured for Geoapify raster tiles.
 * Phase 0 scaffold — listing markers and search filters will be added in Phase 1+.
 */
export function GeoapifyLeafletMap({
  center = [37.7749, -122.4194],
  zoom = 12,
  className = "h-64 w-full rounded-lg border",
}: GeoapifyLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el).setView(center, zoom);

    if (webEnv.geoapifyApiKey && !webEnv.geoapifyApiKey.includes("your-")) {
      L.tileLayer(
        `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${webEnv.geoapifyApiKey}`,
        {
          attribution:
            'Powered by <a href="https://www.geoapify.com/">Geoapify</a> | © OpenStreetMap',
          maxZoom: 20,
        },
      ).addTo(map);
    }

    return () => {
      map.remove();
    };
  }, [center, zoom]);

  return <div ref={containerRef} className={className} />;
}
