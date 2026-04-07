"use client";

import { useEffect, useState } from "react";
import type { ProcessedRecord } from "@/lib/data";
import { ROUTE_COLORS } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
  callsigns: string[];
}

type DirectionFilter = "all" | "hin" | "rueck";

export function RouteMap({ records, callsigns }: Props) {
  const [mounted, setMounted] = useState(false);
  const [direction, setDirection] = useState<DirectionFilter>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredCallsigns =
    direction === "all"
      ? callsigns
      : callsigns.filter((cs) => {
          const rec = records.find((r) => r.callsign === cs);
          return rec?.direction === direction;
        });

  if (!mounted) {
    return (
      <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200 h-[500px] flex items-center justify-center text-zinc-400">
        Loading map...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-zinc-200 overflow-hidden">
      <div className="p-4 border-b border-zinc-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-700">Route Map</h3>
          <p className="text-xs text-zinc-500 mt-1">
            Point color: green = |ETA error| &lt; 60s, orange = 60-120s, red = &gt; 120s
          </p>
        </div>
        <div className="flex gap-1 bg-zinc-100 rounded-lg p-1">
          {(["all", "hin", "rueck"] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDirection(d)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                direction === d
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {d === "all" ? "All" : d === "hin" ? "Hin" : "Rueck"}
            </button>
          ))}
        </div>
      </div>
      <RouteMapInner records={records} callsigns={filteredCallsigns} />
      {/* Legend */}
      <div className="p-3 flex flex-wrap gap-3 border-t border-zinc-200 bg-zinc-50">
        {filteredCallsigns.map((cs) => {
          const label = records.find((r) => r.callsign === cs)?.routeLabel ?? cs;
          const color = ROUTE_COLORS[label] ?? "#999";
          return (
            <div key={cs} className="flex items-center gap-1.5 text-xs">
              <div className="w-3 h-1 rounded" style={{ backgroundColor: color }} />
              <span className="text-zinc-600">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RouteMapInner({ records, callsigns }: Props) {
  const { MapContainer, TileLayer, CircleMarker, Polyline, Popup } = require("react-leaflet");

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  const centerLat = records.reduce((s, r) => s + r.lat, 0) / records.length;
  const centerLon = records.reduce((s, r) => s + r.lon, 0) / records.length;

  return (
    <MapContainer
      center={[centerLat, centerLon]}
      zoom={12}
      style={{ height: "500px", width: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      {callsigns.map((cs) => {
        const ride = records
          .filter((r) => r.callsign === cs)
          .sort((a, b) => a.recordedAt - b.recordedAt);

        if (ride.length === 0) return null;
        const color = ROUTE_COLORS[ride[0].routeLabel] ?? "#999";
        const positions = ride.map((r) => [r.lat, r.lon] as [number, number]);

        return (
          <div key={cs}>
            <Polyline positions={positions} color={color} weight={3} opacity={0.6} />
            {ride.map((r, i) => {
              const absErr = Math.abs(r.errAccurate);
              const pointColor = absErr > 120 ? "#E53935" : absErr > 60 ? "#FF9800" : "#4CAF50";
              return (
                <CircleMarker
                  key={`${cs}-${i}`}
                  center={[r.lat, r.lon]}
                  radius={4}
                  color={pointColor}
                  fillColor={pointColor}
                  fillOpacity={0.8}
                  weight={1}
                >
                  <Popup>
                    <div className="text-xs">
                      <div className="font-bold">{r.routeLabel}</div>
                      <div>ETA error: {Math.round(r.errAccurate)}s</div>
                      <div>GPS accuracy: {r.gpsAccuracy.toFixed(1)}m</div>
                      <div>Latency: {r.latencyMs}ms</div>
                      <div>Remaining: {Math.round(r.actualRemainingS)}s</div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </div>
        );
      })}
    </MapContainer>
  );
}
