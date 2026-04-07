"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { ProcessedRecord, RideSummary } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
  rides: RideSummary[];
}

export function ETAErrorChart({ records, rides }: Props) {
  // Summary stats per model
  const models = [
    { key: "errAccurate" as const, label: "TRAFFIC_AWARE", color: "#2196F3" },
    { key: "errNone" as const, label: "TRAFFIC_UNAWARE", color: "#FF9800" },
    { key: "errOptimistic" as const, label: "TRAFFIC_AWARE_OPTIMAL", color: "#4CAF50" },
  ];

  const summary = models.map((m) => {
    const errors = records.map((r) => r[m.key]);
    const absErrors = errors.map(Math.abs);
    const mean = absErrors.reduce((s, v) => s + v, 0) / absErrors.length;
    const within60 = absErrors.filter((e) => e <= 60).length / absErrors.length;
    const within120 = absErrors.filter((e) => e <= 120).length / absErrors.length;
    return {
      model: m.label,
      color: m.color,
      meanAbsError: Math.round(mean),
      within60: Math.round(within60 * 100),
      within120: Math.round(within120 * 100),
      meanError: Math.round(errors.reduce((s, v) => s + v, 0) / errors.length),
    };
  });

  // Per-route comparison
  const routeGroups = ["Landstrasse", "Stadtfahrt", "Bundesstrasse", "Tunnel"];
  const routeData = routeGroups.map((rg) => {
    const rideRecords = records.filter((r) => r.routeGroup === rg);
    return {
      route: rg,
      aware: Math.round(
        rideRecords.reduce((s, r) => s + Math.abs(r.errAccurate), 0) / rideRecords.length
      ),
      unaware: Math.round(
        rideRecords.reduce((s, r) => s + Math.abs(r.errNone), 0) / rideRecords.length
      ),
      optimal: Math.round(
        rideRecords.reduce((s, r) => s + Math.abs(r.errOptimistic), 0) / rideRecords.length
      ),
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Summary cards */}
      <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
        <h3 className="text-sm font-semibold text-zinc-700 mb-4">Model Comparison</h3>
        <div className="space-y-3">
          {summary.map((s) => (
            <div
              key={s.model}
              className="flex items-center gap-4 p-3 rounded-md bg-zinc-50"
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
              <div className="flex-1">
                <div className="text-xs font-medium text-zinc-500">{s.model}</div>
                <div className="text-lg font-bold text-zinc-900">{s.meanAbsError}s avg |error|</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-500">Within 2 min</div>
                <div className="text-lg font-bold" style={{ color: s.within120 >= 80 ? "#4CAF50" : "#FF9800" }}>
                  {s.within120}%
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-500">Within 1 min</div>
                <div className="text-lg font-bold" style={{ color: s.within60 >= 60 ? "#4CAF50" : "#FF9800" }}>
                  {s.within60}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-route bar chart */}
      <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
        <h3 className="text-sm font-semibold text-zinc-700 mb-4">Mean |ETA Error| by Route</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={routeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="route" tick={{ fontSize: 11 }} />
            <YAxis
              label={{ value: "seconds", angle: -90, position: "insideLeft" }}
              tick={{ fontSize: 11 }}
            />
            <Tooltip labelStyle={{ color: "#27272a" }} />
            <Legend />
            <ReferenceLine y={120} stroke="#E53935" strokeDasharray="3 3" label="2 min" />
            <Bar dataKey="aware" name="TRAFFIC_AWARE" fill="#2196F3" radius={[4, 4, 0, 0]} />
            <Bar dataKey="unaware" name="TRAFFIC_UNAWARE" fill="#FF9800" radius={[4, 4, 0, 0]} />
            <Bar dataKey="optimal" name="TRAFFIC_AWARE_OPTIMAL" fill="#4CAF50" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
