"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import type { ProcessedRecord } from "@/lib/data";
import { ROUTE_COLORS } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
  callsigns: string[];
}

export function GPSAccuracyChart({ records, callsigns }: Props) {
  const accuracies = records.map((r) => r.gpsAccuracy);
  const mean = accuracies.reduce((s, v) => s + v, 0) / accuracies.length;
  const under5 = accuracies.filter((a) => a < 5).length / accuracies.length;
  const under10 = accuracies.filter((a) => a < 10).length / accuracies.length;
  const max = Math.max(...accuracies);

  // Per route group
  const routeGroups = ["Landstrasse", "Stadtfahrt", "Bundesstrasse", "Tunnel"];
  const routeColors = ["#E53935", "#1E88E5", "#43A047", "#FB8C00"];
  const routeData = routeGroups.map((rg, i) => {
    const recs = records.filter((r) => r.routeGroup === rg);
    const accs = recs.map((r) => r.gpsAccuracy);
    return {
      route: rg,
      mean: Math.round(accs.reduce((s, v) => s + v, 0) / accs.length * 100) / 100,
      max: Math.round(Math.max(...accs) * 100) / 100,
      color: routeColors[i],
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Mean Accuracy", value: `${mean.toFixed(1)}m` },
          { label: "Max (worst)", value: `${max.toFixed(1)}m` },
          { label: "< 5m", value: `${Math.round(under5 * 100)}%` },
          { label: "< 10m", value: `${Math.round(under10 * 100)}%` },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg p-4 shadow-sm border border-zinc-200 text-center">
            <div className="text-xs text-zinc-500">{s.label}</div>
            <div className="text-xl font-bold text-zinc-900">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Per route */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">GPS Accuracy by Route</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={routeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="route" tick={{ fontSize: 11 }} />
              <YAxis label={{ value: "meters", angle: -90, position: "insideLeft" }} tick={{ fontSize: 11 }} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <Legend />
              <Bar dataKey="mean" name="Mean" radius={[4, 4, 0, 0]}>
                {routeData.map((d, i) => (
                  <Cell key={i} fill={d.color} fillOpacity={0.7} />
                ))}
              </Bar>
              <Bar dataKey="max" name="Max" radius={[4, 4, 0, 0]}>
                {routeData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Over time */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">GPS Accuracy Over Ride Duration</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="elapsed" type="number" label={{ value: "Elapsed (s)", position: "insideBottom", offset: -5 }} tick={{ fontSize: 11 }} />
              <YAxis label={{ value: "Accuracy (m)", angle: -90, position: "insideLeft" }} tick={{ fontSize: 11 }} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <ReferenceLine y={10} stroke="#FF9800" strokeDasharray="3 3" label="10m" />
              {callsigns.map((cs) => {
                const ride = records
                  .filter((r) => r.callsign === cs)
                  .map((r) => ({ elapsed: Math.round(r.elapsedS), accuracy: Math.round(r.gpsAccuracy * 100) / 100 }));
                return (
                  <Line
                    key={cs}
                    data={ride}
                    dataKey="accuracy"
                    stroke={ROUTE_COLORS[records.find((r) => r.callsign === cs)?.routeLabel ?? ""] ?? "#999"}
                    dot={{ r: 2 }}
                    strokeWidth={1.5}
                    name={records.find((r) => r.callsign === cs)?.routeLabel}
                    connectNulls
                  />
                );
              })}
              <Legend verticalAlign="top" height={40} wrapperStyle={{ fontSize: 10 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
