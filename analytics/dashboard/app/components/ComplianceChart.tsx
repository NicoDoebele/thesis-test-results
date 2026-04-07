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
} from "recharts";
import type { ProcessedRecord } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
}

export function ComplianceChart({ records }: Props) {
  // Cumulative compliance: for each threshold, what % of estimates are within it?
  const thresholds = Array.from({ length: 31 }, (_, i) => i * 10);
  const cumulativeData = thresholds.map((t) => ({
    threshold: t,
    aware: Math.round(
      (records.filter((r) => Math.abs(r.errAccurate) <= t).length / records.length) * 1000
    ) / 10,
    unaware: Math.round(
      (records.filter((r) => Math.abs(r.errNone) <= t).length / records.length) * 1000
    ) / 10,
    optimal: Math.round(
      (records.filter((r) => Math.abs(r.errOptimistic) <= t).length / records.length) * 1000
    ) / 10,
  }));

  // Progress-based compliance (10% bins)
  const progressBins = Array.from({ length: 10 }, (_, i) => ({
    label: `${i * 10}-${(i + 1) * 10}%`,
    min: i * 10,
    max: (i + 1) * 10,
  }));

  const progressData = progressBins.map((bin) => {
    const binRecords = records.filter((r) => {
      const progress = (r.elapsedS / r.rideDurationS) * 100;
      return progress >= bin.min && progress < bin.max;
    });
    if (binRecords.length === 0) return { label: bin.label, aware: 0, unaware: 0, optimal: 0 };
    return {
      label: bin.label,
      aware: Math.round(
        (binRecords.filter((r) => Math.abs(r.errAccurate) <= 120).length / binRecords.length) * 1000
      ) / 10,
      unaware: Math.round(
        (binRecords.filter((r) => Math.abs(r.errNone) <= 120).length / binRecords.length) * 1000
      ) / 10,
      optimal: Math.round(
        (binRecords.filter((r) => Math.abs(r.errOptimistic) <= 120).length / binRecords.length) * 1000
      ) / 10,
    };
  });

  // Find threshold for 95% compliance
  const find95 = (key: "aware" | "unaware" | "optimal") =>
    cumulativeData.find((d) => d[key] >= 95)?.threshold ?? ">300";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "TRAFFIC_AWARE", value: find95("aware"), color: "#2196F3" },
          { label: "TRAFFIC_UNAWARE", value: find95("unaware"), color: "#FF9800" },
          { label: "TRAFFIC_AWARE_OPTIMAL", value: find95("optimal"), color: "#4CAF50" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg p-4 shadow-sm border border-zinc-200 text-center">
            <div className="text-xs text-zinc-500">{s.label}</div>
            <div className="text-sm text-zinc-400 mt-1">95% compliance at</div>
            <div className="text-2xl font-bold" style={{ color: s.color }}>
              +/- {s.value}s
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">
            Cumulative Compliance: What Threshold for 95%?
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={cumulativeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="threshold" label={{ value: "Error tolerance (s)", position: "insideBottom", offset: -5 }} tick={{ fontSize: 11 }} />
              <YAxis label={{ value: "% within tolerance", angle: -90, position: "insideLeft" }} tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <Legend verticalAlign="top" />
              <ReferenceLine y={95} stroke="#E53935" strokeDasharray="3 3" label="95%" />
              <ReferenceLine x={120} stroke="#9E9E9E" strokeDasharray="3 3" label="2 min" />
              <Line type="monotone" dataKey="aware" name="TRAFFIC_AWARE" stroke="#2196F3" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="unaware" name="TRAFFIC_UNAWARE" stroke="#FF9800" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="optimal" name="TRAFFIC_AWARE_OPTIMAL" stroke="#4CAF50" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">
            +/- 2 Min Compliance by Journey Progress
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 9 }} />
              <YAxis label={{ value: "% within 2 min", angle: -90, position: "insideLeft" }} tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <Legend verticalAlign="top" />
              <ReferenceLine y={100} stroke="#4CAF50" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="aware" name="TRAFFIC_AWARE" stroke="#2196F3" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="unaware" name="TRAFFIC_UNAWARE" stroke="#FF9800" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="optimal" name="TRAFFIC_AWARE_OPTIMAL" stroke="#4CAF50" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
