"use client";

import { useEffect, useState } from "react";
import { processData, type RawRecord, type ProcessedRecord, type RideSummary } from "@/lib/data";
import { ETAErrorChart } from "./components/ETAErrorChart";
import { ETAConvergenceChart } from "./components/ETAConvergenceChart";
import { PacketDeliveryChart } from "./components/PacketDeliveryChart";
import { LatencyChart } from "./components/LatencyChart";
import { GPSAccuracyChart } from "./components/GPSAccuracyChart";
import { RideOverviewTable } from "./components/RideOverviewTable";
import { RouteMap } from "./components/RouteMap";
import { ComplianceChart } from "./components/ComplianceChart";
import { HinVsRueckChart } from "./components/HinVsRueckChart";

type Section =
  | "overview"
  | "eta-error"
  | "eta-convergence"
  | "compliance"
  | "packets"
  | "latency"
  | "gps"
  | "map"
  | "hin-vs-rueck";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "eta-error", label: "ETA Error" },
  { id: "eta-convergence", label: "ETA Convergence" },
  { id: "compliance", label: "Compliance" },
  { id: "packets", label: "Packet Delivery" },
  { id: "latency", label: "Latency" },
  { id: "gps", label: "GPS Accuracy" },
  { id: "map", label: "Route Map" },
  { id: "hin-vs-rueck", label: "Hin vs. Rueck" },
];

export default function Home() {
  const [records, setRecords] = useState<ProcessedRecord[]>([]);
  const [rides, setRides] = useState<RideSummary[]>([]);
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data.json")
      .then((r) => r.json())
      .then((raw: RawRecord[]) => {
        const { records, rides } = processData(raw);
        setRecords(records);
        setRides(rides);
        setLoading(false);
      });
  }, []);

  const callsigns = [...new Set(records.map((r) => r.callsign))].sort();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-100">
        <div className="text-zinc-500">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-100">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <h1 className="text-xl font-bold text-zinc-900">
            KatApp Vehicle Tracking -- Evaluation
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {records.length} data points across {rides.length} rides (4 routes, hin + rueck)
          </p>
        </div>
        <nav className="max-w-[1400px] mx-auto px-6 flex gap-1 overflow-x-auto pb-2">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                activeSection === s.id
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Content */}
      <main className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {activeSection === "overview" && (
          <>
            <SectionHeader
              title="Ride Overview"
              description="Summary of all 8 test rides across 4 route types."
            />
            <RideOverviewTable rides={rides} />
          </>
        )}

        {activeSection === "eta-error" && (
          <>
            <SectionHeader
              title="ETA Error Analysis"
              description="Comparison of the 3 Google Maps traffic models. Which is most accurate for emergency vehicle routing?"
            />
            <ETAErrorChart records={records} rides={rides} />
          </>
        )}

        {activeSection === "eta-convergence" && (
          <>
            <SectionHeader
              title="ETA Convergence Over Time"
              description="How the ETA estimate evolves as the vehicle approaches the destination. Black line = actual remaining time."
            />
            <ETAConvergenceChart records={records} callsigns={callsigns} />
          </>
        )}

        {activeSection === "compliance" && (
          <>
            <SectionHeader
              title="ETA Compliance (+/- 2 min)"
              description="Expert requirement: ETA should be within +/- 2 minutes. How often does each model meet this?"
            />
            <ComplianceChart records={records} />
          </>
        )}

        {activeSection === "packets" && (
          <>
            <SectionHeader
              title="Packet Delivery"
              description="GPS updates are sent every 10 seconds. How reliably do they arrive?"
            />
            <PacketDeliveryChart records={records} rides={rides} />
          </>
        )}

        {activeSection === "latency" && (
          <>
            <SectionHeader
              title="Data Latency"
              description="Time from GPS recording on the phone to receipt at the backend. Thresholds: strict 20s, moderate 60s."
            />
            <LatencyChart records={records} callsigns={callsigns} />
          </>
        )}

        {activeSection === "gps" && (
          <>
            <SectionHeader
              title="GPS Accuracy"
              description="Reported GPS accuracy from the device (meters). Varies by route type -- tunnels and city canyons reduce accuracy."
            />
            <GPSAccuracyChart records={records} callsigns={callsigns} />
          </>
        )}

        {activeSection === "map" && (
          <>
            <SectionHeader
              title="Route Map"
              description="All GPS points on a map, color-coded by ETA error. Click points for details."
            />
            <RouteMap records={records} callsigns={callsigns} />
          </>
        )}

        {activeSection === "hin-vs-rueck" && (
          <>
            <SectionHeader
              title="Hin vs. Rueck Comparison"
              description="Does driving the same route in opposite directions yield different tracking quality?"
            />
            <HinVsRueckChart rides={rides} />
          </>
        )}
      </main>
    </div>
  );
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-zinc-900">{title}</h2>
      <p className="text-sm text-zinc-500 mt-1">{description}</p>
    </div>
  );
}
