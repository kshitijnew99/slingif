"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Lead } from "@/lib/types";

function MapWheelZoom() {
  const map = useMap();

  useEffect(() => {
    const el = map.getContainer();
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [map]);

  return null;
}

export default function LeadMap({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return <div className="h-[320px] rounded-lg border border-dashed border-border flex items-center justify-center text-sm text-muted-foreground">Map appears once leads are scraped</div>;
  }
  const center: [number, number] = [
    leads.reduce((s, l) => s + l.lat, 0) / leads.length,
    leads.reduce((s, l) => s + l.lng, 0) / leads.length,
  ];
  const cartoKey = process.env.NEXT_PUBLIC_CARTO_BASEMAP_KEY?.trim();
  const tileUrl = cartoKey
    ? `https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`
    : "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png";
  return (
    <div className="h-[320px] rounded-lg overflow-hidden border border-border">
      <MapContainer
        center={center}
        zoom={14}
        minZoom={3}
        maxZoom={20}
        className="h-full w-full"
        scrollWheelZoom
        doubleClickZoom
        touchZoom
        zoomControl
      >
        <MapWheelZoom />
        <TileLayer
          attribution='&copy; OpenStreetMap &copy; CARTO'
          url={tileUrl}
          subdomains={["a", "b", "c", "d"]}
          maxZoom={20}
        />
        {leads.map((l) => (
          <CircleMarker
            key={l.id}
            center={[l.lat, l.lng]}
            radius={7}
            pathOptions={{ color: "#065ed0", fillColor: "#076ff8", fillOpacity: 0.85, weight: 1.5 }}
          >
            <Tooltip>{l.name}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
