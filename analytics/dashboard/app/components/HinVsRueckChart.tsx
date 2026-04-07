"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { RideSummary } from "@/lib/data";

interface Props {
  rides: RideSummary[];
}

export function HinVsRueckChart({ rides }: Props) {
  const routeGroups = ["Landstrasse", "Stadtfahrt", "Bundesstrasse", "Tunnel"];

  const metrics = [
    { key: "avgAbsErrAccurate", label: "Mean |ETA Error| (s)", unit: "s" },
    { key: "avgLatencyMs", label: "Mean Latency (ms)", unit: "ms" },
    { key: "avgGpsAccuracy", label: "Mean GPS Accuracy (m)", unit: "m" },
    { key: "packetDeliveryPct", label: "Packet Delivery (%)", unit: "%" },
  ] as const;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {metrics.map((metric) => {
        const data = routeGroups.map((rg) => {
          const hin = rides.find((r) => r.routeGroup === rg && r.direction === "hin");
          const rueck = rides.find((r) => r.routeGroup === rg && r.direction === "rueck");
          return {
            route: rg,
            hin: hin ? Math.round(hin[metric.key] * 10) / 10 : 0,
            rueck: rueck ? Math.round(rueck[metric.key] * 10) / 10 : 0,
          };
        });

        return (
          <div key={metric.key} className="bg-white rounded-lg p-5 shadow-sm border border-zinc-200">
            <h3 className="text-sm font-semibold text-zinc-700 mb-4">{metric.label}</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="route" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `${v}${metric.unit}`} labelStyle={{ color: "#27272a" }} />
                <Legend />
                <Bar dataKey="hin" name="Hin" fill="#1E88E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rueck" name="Rueck" fill="#E53935" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );
      })}
    </div>
  );
}
