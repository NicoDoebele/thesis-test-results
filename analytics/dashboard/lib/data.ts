export interface RawRecord {
  vehicleCallsign: string;
  vehicleLocation: { accuracy: number; lat: number; long: number };
  time: { receivedAt: number; recordedAt: number };
  eta: {
    googleResponseAccurate: GoogleEta[];
    googleResponseNone: GoogleEta[];
    googleResponseOptimistic: GoogleEta[];
  };
}

interface GoogleEta {
  duration: string;
  distanceMeters: number;
  condition: string;
  localizedValues: {
    distance: { text: string };
    duration: { text: string };
    staticDuration: { text: string };
  };
  destinationIndex: number;
  originIndex: number;
  status: Record<string, unknown>;
}

export interface ProcessedRecord {
  callsign: string;
  routeLabel: string;
  routeGroup: string;
  direction: "hin" | "rueck";
  lat: number;
  lon: number;
  gpsAccuracy: number;
  recordedAt: number;
  receivedAt: number;
  latencyMs: number;
  etaAccurateS: number;
  etaNoneS: number;
  etaOptimisticS: number;
  distanceM: number;
  elapsedS: number;
  rideDurationS: number;
  actualRemainingS: number;
  errAccurate: number;
  errNone: number;
  errOptimistic: number;
  gapS: number | null;
}

export interface RideSummary {
  callsign: string;
  routeLabel: string;
  routeGroup: string;
  direction: "hin" | "rueck";
  records: number;
  durationS: number;
  distanceM: number;
  avgLatencyMs: number;
  avgAbsErrAccurate: number;
  avgAbsErrNone: number;
  avgAbsErrOptimistic: number;
  avgGpsAccuracy: number;
  packetDeliveryPct: number;
  maxGapS: number;
}

const ROUTE_MAP: Record<string, { label: string; group: string; direction: "hin" | "rueck" }> = {
  "1/83-1": { label: "Landstrasse (hin)", group: "Landstrasse", direction: "hin" },
  "1/83-2": { label: "Landstrasse (rueck)", group: "Landstrasse", direction: "rueck" },
  "1/83-3": { label: "Tunnel (rueck)", group: "Tunnel", direction: "rueck" },
  "1/83-4": { label: "Tunnel (hin)", group: "Tunnel", direction: "hin" },
  "1/83-5": { label: "Bundesstrasse (rueck)", group: "Bundesstrasse", direction: "rueck" },
  "1/83-6": { label: "Bundesstrasse (hin)", group: "Bundesstrasse", direction: "hin" },
  "1/83-7": { label: "Stadtfahrt (rueck)", group: "Stadtfahrt", direction: "rueck" },
  "2/83-1": { label: "Stadtfahrt (hin)", group: "Stadtfahrt", direction: "hin" },
};

function parseDuration(s: string): number {
  return parseInt(s.replace("s", ""), 10);
}

export function processData(raw: RawRecord[]): {
  records: ProcessedRecord[];
  rides: RideSummary[];
} {
  const sorted = [...raw].sort(
    (a, b) =>
      a.vehicleCallsign.localeCompare(b.vehicleCallsign) ||
      a.time.recordedAt - b.time.recordedAt
  );

  const byCallsign = new Map<string, RawRecord[]>();
  for (const r of sorted) {
    const arr = byCallsign.get(r.vehicleCallsign) ?? [];
    arr.push(r);
    byCallsign.set(r.vehicleCallsign, arr);
  }

  const records: ProcessedRecord[] = [];
  const rides: RideSummary[] = [];

  for (const [callsign, rideRecords] of byCallsign) {
    const route = ROUTE_MAP[callsign];
    if (!route) continue;

    const startTime = rideRecords[0].time.recordedAt;
    const endTime = rideRecords[rideRecords.length - 1].time.recordedAt;
    const rideDurationS = (endTime - startTime) / 1000;

    let prevRecordedAt: number | null = null;

    const rideProcessed: ProcessedRecord[] = [];

    for (const r of rideRecords) {
      const etaAcc = parseDuration(r.eta.googleResponseAccurate[0].duration);
      const etaNone = parseDuration(r.eta.googleResponseNone[0].duration);
      const etaOpt = parseDuration(r.eta.googleResponseOptimistic[0].duration);
      const elapsedS = (r.time.recordedAt - startTime) / 1000;
      const actualRemainingS = rideDurationS - elapsedS;
      const gapS = prevRecordedAt !== null ? (r.time.recordedAt - prevRecordedAt) / 1000 : null;

      const processed: ProcessedRecord = {
        callsign,
        routeLabel: route.label,
        routeGroup: route.group,
        direction: route.direction,
        lat: r.vehicleLocation.lat,
        lon: r.vehicleLocation.long,
        gpsAccuracy: r.vehicleLocation.accuracy,
        recordedAt: r.time.recordedAt,
        receivedAt: r.time.receivedAt,
        latencyMs: r.time.receivedAt - r.time.recordedAt,
        etaAccurateS: etaAcc,
        etaNoneS: etaNone,
        etaOptimisticS: etaOpt,
        distanceM: r.eta.googleResponseAccurate[0].distanceMeters,
        elapsedS,
        rideDurationS,
        actualRemainingS,
        errAccurate: etaAcc - actualRemainingS,
        errNone: etaNone - actualRemainingS,
        errOptimistic: etaOpt - actualRemainingS,
        gapS,
      };

      rideProcessed.push(processed);
      prevRecordedAt = r.time.recordedAt;
    }

    records.push(...rideProcessed);

    const gaps = rideProcessed.filter((r) => r.gapS !== null).map((r) => r.gapS!);
    const expectedPackets = Math.floor(rideDurationS / 10) + 1;

    rides.push({
      callsign,
      routeLabel: route.label,
      routeGroup: route.group,
      direction: route.direction,
      records: rideProcessed.length,
      durationS: rideDurationS,
      distanceM: rideProcessed[0].distanceM,
      avgLatencyMs: rideProcessed.reduce((s, r) => s + r.latencyMs, 0) / rideProcessed.length,
      avgAbsErrAccurate:
        rideProcessed.reduce((s, r) => s + Math.abs(r.errAccurate), 0) / rideProcessed.length,
      avgAbsErrNone:
        rideProcessed.reduce((s, r) => s + Math.abs(r.errNone), 0) / rideProcessed.length,
      avgAbsErrOptimistic:
        rideProcessed.reduce((s, r) => s + Math.abs(r.errOptimistic), 0) / rideProcessed.length,
      avgGpsAccuracy:
        rideProcessed.reduce((s, r) => s + r.gpsAccuracy, 0) / rideProcessed.length,
      packetDeliveryPct: (rideProcessed.length / expectedPackets) * 100,
      maxGapS: gaps.length > 0 ? Math.max(...gaps) : 0,
    });
  }

  return { records, rides };
}

export const ROUTE_COLORS: Record<string, string> = {
  "Landstrasse (hin)": "#E53935",
  "Landstrasse (rueck)": "#EF5350",
  "Tunnel (hin)": "#1E88E5",
  "Tunnel (rueck)": "#42A5F5",
  "Bundesstrasse (hin)": "#43A047",
  "Bundesstrasse (rueck)": "#66BB6A",
  "Stadtfahrt (hin)": "#FB8C00",
  "Stadtfahrt (rueck)": "#FFA726",
};
