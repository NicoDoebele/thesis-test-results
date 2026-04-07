"use client";

import type { RideSummary } from "@/lib/data";

interface Props {
  rides: RideSummary[];
}

function formatDuration(s: number): string {
  const min = Math.floor(s / 60);
  const sec = Math.round(s % 60);
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export function RideOverviewTable({ rides }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-zinc-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="text-left p-3 font-semibold text-zinc-600">Ride</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Direction</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Duration</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Distance</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Packets</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Delivery %</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Max Gap</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Avg Latency</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Avg |ETA Err|</th>
              <th className="text-right p-3 font-semibold text-zinc-600">Avg GPS Acc</th>
            </tr>
          </thead>
          <tbody>
            {rides.map((r) => (
              <tr key={r.callsign} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="p-3 font-medium text-zinc-900">{r.routeGroup}</td>
                <td className="p-3 text-right">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    r.direction === "hin" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                  }`}>
                    {r.direction}
                  </span>
                </td>
                <td className="p-3 text-right font-mono text-zinc-800">{formatDuration(r.durationS)}</td>
                <td className="p-3 text-right font-mono text-zinc-800">{(r.distanceM / 1000).toFixed(1)} km</td>
                <td className="p-3 text-right font-mono text-zinc-800">{r.records}</td>
                <td className="p-3 text-right">
                  <span className={`font-mono font-bold ${
                    r.packetDeliveryPct >= 95 ? "text-green-600" : r.packetDeliveryPct >= 85 ? "text-yellow-600" : "text-red-600"
                  }`}>
                    {r.packetDeliveryPct.toFixed(1)}%
                  </span>
                </td>
                <td className="p-3 text-right font-mono">
                  <span className={r.maxGapS > 30 ? "text-red-600 font-bold" : "text-zinc-800"}>
                    {r.maxGapS.toFixed(0)}s
                  </span>
                </td>
                <td className="p-3 text-right font-mono text-zinc-800">{Math.round(r.avgLatencyMs)}ms</td>
                <td className="p-3 text-right font-mono">
                  <span className={r.avgAbsErrAccurate > 120 ? "text-red-600 font-bold" : "text-green-600"}>
                    {Math.round(r.avgAbsErrAccurate)}s
                  </span>
                </td>
                <td className="p-3 text-right font-mono text-zinc-800">{r.avgGpsAccuracy.toFixed(1)}m</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
