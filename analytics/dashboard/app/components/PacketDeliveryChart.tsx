"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import type { ProcessedRecord, RideSummary } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
  rides: RideSummary[];
}

export function PacketDeliveryChart({ records, rides }: Props) {
  const gaps = records.filter((r) => r.gapS !== null).map((r) => r.gapS!);

  // Gap histogram
  const bins = [
    { label: "0-10s", min: 0, max: 10 },
    { label: "10-15s", min: 10, max: 15 },
    { label: "15-20s", min: 15, max: 20 },
    { label: "20-30s", min: 20, max: 30 },
    { label: "30-60s", min: 30, max: 60 },
    { label: "60s+", min: 60, max: Infinity },
  ];

  const histogram = bins.map((b) => ({
    label: b.label,
    count: gaps.filter((g) => g >= b.min && g < b.max).length,
    color:
      b.max <= 15
        ? "#4CAF50"
        : b.max <= 30
          ? "#FFC107"
          : b.max <= 60
            ? "#FF9800"
            : "#F44336",
  }));

  // Loss streaks
  const streaks = { "On time": 0, "1 missed": 0, "2 missed": 0, "3+ missed": 0 };
  for (const g of gaps) {
    const missed = Math.round(g / 10) - 1;
    if (missed <= 0) streaks["On time"]++;
    else if (missed === 1) streaks["1 missed"]++;
    else if (missed === 2) streaks["2 missed"]++;
    else streaks["3+ missed"]++;
  }

  const streakData = Object.entries(streaks).map(([label, count]) => ({
    label,
    count,
    color:
      label === "On time"
        ? "#4CAF50"
        : label === "1 missed"
          ? "#FFC107"
          : label === "2 missed"
            ? "#FF9800"
            : "#F44336",
  }));

  // Delivery rate per ride
  const deliveryData = rides.map((r) => ({
    ride: r.routeLabel,
    rate: Math.round(r.packetDeliveryPct * 10) / 10,
    color: r.packetDeliveryPct >= 95 ? "#4CAF50" : r.packetDeliveryPct >= 85 ? "#FFC107" : "#F44336",
  }));

  const meanGap = gaps.reduce((s, g) => s + g, 0) / gaps.length;
  const maxGap = Math.max(...gaps);
  const gapsOver20 = gaps.filter((g) => g > 20).length;

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Mean Gap", value: `${meanGap.toFixed(1)}s`, ok: meanGap <= 12 },
          { label: "Max Gap", value: `${maxGap.toFixed(0)}s`, ok: maxGap <= 30 },
          { label: "Gaps > 20s", value: `${gapsOver20}`, ok: gapsOver20 <= 3 },
          { label: "Total Packets", value: `${records.length}`, ok: true },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg p-4 shadow-sm border border-zinc-200 text-center">
            <div className="text-xs text-zinc-500">{s.label}</div>
            <div className={`text-2xl font-bold ${s.ok ? "text-green-600" : "text-orange-500"}`}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gap histogram */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">Packet Gap Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={histogram}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {histogram.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Loss streaks */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">Consecutive Packet Loss</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={streakData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelStyle={{ color: "#27272a" }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {streakData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Delivery rate */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
          <h3 className="text-sm font-semibold text-zinc-700 mb-4">Packet Delivery Rate</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={deliveryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" domain={[70, 110]} tick={{ fontSize: 11 }} />
              <YAxis dataKey="ride" type="category" tick={{ fontSize: 9 }} width={120} />
              <Tooltip formatter={(v) => `${v}%`} labelStyle={{ color: "#27272a" }} />
              <ReferenceLine x={100} stroke="#4CAF50" strokeDasharray="3 3" />
              <Bar dataKey="rate" radius={[0, 4, 4, 0]}>
                {deliveryData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
