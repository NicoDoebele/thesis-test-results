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
  AreaChart,
  Area,
} from "recharts";
import type { ProcessedRecord } from "@/lib/data";
import { ROUTE_COLORS } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
  callsigns: string[];
}

export function LatencyChart({ records, callsigns }: Props) {
  const latencies = records.map((r) => r.latencyMs);
  const mean = latencies.reduce((s, v) => s + v, 0) / latencies.length;
  const sorted = [...latencies].sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const p99 = sorted[Math.floor(sorted.length * 0.99)];
  const max = Math.max(...latencies);
  const under500 = latencies.filter((l) => l < 500).length / latencies.length;
  const under1000 = latencies.filter((l) => l < 1000).length / latencies.length;

  // Histogram data
  const binSize = 100;
  const maxBin = 3000;
  const histBins: { range: string; count: number }[] = [];
  for (let i = 0; i < maxBin; i += binSize) {
    histBins.push({
      range: `${i}`,
      count: latencies.filter((l) => l >= i && l < i + binSize).length,
    });
  }
  histBins.push({
    range: `${maxBin}+`,
    count: latencies.filter((l) => l >= maxBin).length,
  });

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: "Mean", value: `${Math.round(mean)}ms` },
          { label: "P95", value: `${p95}ms` },
          { label: "P99", value: `${p99}ms` },
          { label: "Max", value: `${max}ms` },
          { label: "< 500ms", value: `${Math.round(under500 * 100)}%` },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg p-4 shadow-sm border border-zinc-200 text-center">
            <div className="text-xs text-zinc-500">{s.label}</div>
            <div className="text-xl font-bold text-zinc-900">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribution */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">Latency Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={histBins}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="range" tick={{ fontSize: 9 }} interval={4} label={{ value: "ms", position: "insideBottom", offset: -5 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <Area type="monotone" dataKey="count" fill="#7E57C2" stroke="#5E35B1" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Over time per ride */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">Latency Over Ride Duration</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="elapsed"
                type="number"
                label={{ value: "Elapsed (s)", position: "insideBottom", offset: -5 }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                label={{ value: "Latency (ms)", angle: -90, position: "insideLeft" }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <ReferenceLine y={1000} stroke="#FF9800" strokeDasharray="3 3" label="1s" />
              {callsigns.map((cs) => {
                const ride = records
                  .filter((r) => r.callsign === cs)
                  .map((r) => ({ elapsed: Math.round(r.elapsedS), latency: r.latencyMs }));
                return (
                  <Line
                    key={cs}
                    data={ride}
                    dataKey="latency"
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
