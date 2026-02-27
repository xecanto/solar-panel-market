"use client";

import { useEffect, useRef } from "react";
import type { MapMarker } from "../lib/types";

interface ShopMapProps {
  markers: MapMarker[];
  onMarkerClick?: (marker: MapMarker) => void;
  userCoords?: { lat: number; lng: number } | null;
}

export function ShopMap({ markers, onMarkerClick, userCoords }: ShopMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token) return;

    let mapboxgl: typeof import("mapbox-gl");
    import("mapbox-gl").then((mb) => {
      mapboxgl = mb;
      mb.default.accessToken = token;

      if (mapRef.current) return;

      const defaultCenter: [number, number] =
        markers.length > 0
          ? [markers[0].lng, markers[0].lat]
          : userCoords
          ? [userCoords.lng, userCoords.lat]
          : [74.3587, 31.5204]; // Lahore default

      const map = new mb.default.Map({
        container: mapContainer.current!,
        style: "mapbox://styles/mapbox/streets-v12",
        center: defaultCenter,
        zoom: 11,
      });

      mapRef.current = map;

      map.on("load", () => {
        // User location marker
        if (userCoords) {
          const el = document.createElement("div");
          el.className = "w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow";
          new mb.default.Marker({ element: el })
            .setLngLat([userCoords.lng, userCoords.lat])
            .setPopup(new mb.default.Popup({ offset: 10 }).setText("Your location"))
            .addTo(map);
        }

        // Shop markers
        markers.forEach((m) => {
          const el = document.createElement("div");
          el.className = `flex items-center justify-center w-9 h-9 rounded-full cursor-pointer text-sm font-bold shadow-md border-2
            ${m.is_verified ? "bg-amber-400 border-amber-600 text-amber-900" : "bg-white border-zinc-400 text-zinc-700"}`;
          el.innerHTML = m.avg_rating ? `${m.avg_rating.toFixed(1)}` : "☀️";
          el.title = m.name;

          const popup = new mb.default.Popup({ offset: 25, closeButton: false }).setHTML(`
            <div style="font-family:sans-serif;min-width:160px">
              <strong style="display:block;margin-bottom:2px">${m.name}</strong>
              <span style="font-size:12px;color:#666">${m.city}${m.avg_rating ? ` · ⭐ ${m.avg_rating.toFixed(1)}` : ""}</span>
              ${m.is_verified ? '<span style="font-size:11px;color:green;display:block;margin-top:2px">✓ Verified</span>' : ""}
              <a href="/shops/${m.id}" style="display:block;margin-top:6px;font-size:12px;color:#d97706;font-weight:600">View Shop →</a>
            </div>
          `);

          new mb.default.Marker({ element: el })
            .setLngLat([m.lng, m.lat])
            .setPopup(popup)
            .addTo(map);

          el.addEventListener("click", () => onMarkerClick?.(m));
        });
      });
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="text-center text-sm text-zinc-500 dark:text-zinc-400 p-8">
          <p className="text-2xl mb-2">🗺️</p>
          <p className="font-medium">Map not configured</p>
          <p className="text-xs mt-1">Set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN in .env</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={mapContainer} className="h-full w-full rounded-xl overflow-hidden" />
  );
}
