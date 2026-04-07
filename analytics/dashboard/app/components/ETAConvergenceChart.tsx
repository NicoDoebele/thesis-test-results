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
  Area,
  ComposedChart,
  ResponsiveContainer,
} from "recharts";
import type { ProcessedRecord } from "@/lib/data";

interface Props {
  records: ProcessedRecord[];
  callsigns: string[];
}

export function ETAConvergenceChart({ records, callsigns }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {callsigns.map((cs) => {
        const ride = records
          .filter((r) => r.callsign === cs)
          .sort((a, b) => a.elapsedS - b.elapsedS);

        if (ride.length === 0) return null;

        const data = ride.map((r) => ({
          elapsed: Math.round(r.elapsedS),
          actual: Math.round(r.actualRemainingS),
          aware: r.etaAccurateS,
          unaware: r.etaNoneS,
          optimal: r.etaOptimisticS,
        }));

        return (
          <div key={cs} className="bg-white rounded-lg p-4 shadow-sm border border-zinc-200">
            <h3 className="text-sm font-semibold text-zinc-700 mb-2">{ride[0].routeLabel}</h3>
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="elapsed"
                  label={{ value: "Elapsed (s)", position: "insideBottom", offset: -5 }}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  label={{ value: "Remaining (s)", angle: -90, position: "insideLeft" }}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    `${value}s`,
                    name === "actual"
                      ? "Actual"
                      : name === "aware"
                        ? "TRAFFIC_AWARE"
                        : name === "unaware"
                          ? "TRAFFIC_UNAWARE"
                          : "TRAFFIC_AWARE_OPTIMAL",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  fill="#e0e0e0"
                  stroke="none"
                  fillOpacity={0.3}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="#212121"
                  strokeWidth={2.5}
                  dot={false}
                  name="actual"
                />
                <Line
                  type="monotone"
                  dataKey="aware"
                  stroke="#2196F3"
                  strokeWidth={1.5}
                  dot={{ r: 2 }}
                  name="aware"
                />
                <Line
                  type="monotone"
                  dataKey="unaware"
                  stroke="#FF9800"
                  strokeWidth={1.5}
                  dot={{ r: 2 }}
                  name="unaware"
                />
                <Line
                  type="monotone"
                  dataKey="optimal"
                  stroke="#4CAF50"
                  strokeWidth={1.5}
                  dot={{ r: 2 }}
                  name="optimal"
                />
                {cs === callsigns[0] && (
                  <Legend
                    verticalAlign="top"
                    height={30}
                    wrapperStyle={{ fontSize: 11, color: "#27272a" }}
                    formatter={(value) =>
                      value === "actual"
                        ? "Actual Remaining"
                        : value === "aware"
                          ? "TRAFFIC_AWARE"
                          : value === "unaware"
                            ? "TRAFFIC_UNAWARE"
                            : "TRAFFIC_AWARE_OPTIMAL"
                    }
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        );
      })}
    </div>
  );
}
