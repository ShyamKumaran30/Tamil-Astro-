import crypto from "node:crypto";
import { resolveBirthPlace } from "@/lib/astro/resolveBirthPlace";
import type { ChartPreviewRequest } from "@/lib/validation/chartPreview";
import { getLocalDateInTimezone } from "@/lib/astro/dateUtils";

export interface ResolvedBirthInput {
  name: string;
  gender: "male" | "female" | "other";
  date: string;
  time: string;
  country: string;
  place: string;
  birthLocalIso: string;
  birthUtcIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: "lahiri" | "raman" | "kp";
  nodeType: "true" | "mean";
  precision: "exact" | "approximate" | "unknown";
  targetDateLocal: string;
  chartHash: string;
}

export function localToUtcIso(
  date: string,
  time: string,
  timeZone: string
): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);

  const check = new Date(Date.UTC(y, m - 1, d, hh, mm));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    throw new Error("Invalid calendar date");
  }

  let guessMs = Date.UTC(y, m - 1, d, hh, mm);
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(
      fmt
        .formatToParts(new Date(guessMs))
        .filter((p) => p.type !== "literal")
        .map((p) => [p.type, Number(p.value)])
    );
    const observedUtcMs = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour === 24 ? 0 : parts.hour,
      parts.minute,
      parts.second
    );
    const diffMs = guessMs - observedUtcMs;
    guessMs = Date.UTC(y, m - 1, d, hh, mm) + diffMs;
  }

  return new Date(guessMs).toISOString();
}

export function buildChartHash(params: {
  birthUtcIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: string;
  nodeType: string;
  engineVersion: string;
  targetDateLocal: string;
}): string {
  const canonical = [
    params.birthUtcIso,
    params.latitude.toFixed(4),
    params.longitude.toFixed(4),
    params.timezone,
    params.ayanamsa,
    params.nodeType,
    params.engineVersion,
    params.targetDateLocal,
  ].join("|");

  return crypto.createHash("sha256").update(canonical).digest("hex");
}

export async function resolveBirthInput(
  req: ChartPreviewRequest,
  engineVersion: string
): Promise<ResolvedBirthInput> {
  const coords = req.coordinates
    ? req.coordinates
    : await (async () => {
        const resolved = await resolveBirthPlace({
          country: req.country,
          place: req.place,
        });
        return {
          latitude: resolved.lat,
          longitude: resolved.lon,
          timezone: resolved.timezone,
        };
      })();

  const birthUtcIso = localToUtcIso(req.date, req.time, coords.timezone);
  const targetDateLocal =
    req.targetDateLocal ?? getLocalDateInTimezone(coords.timezone);

  const chartHash = buildChartHash({
    birthUtcIso,
    latitude: coords.latitude,
    longitude: coords.longitude,
    timezone: coords.timezone,
    ayanamsa: req.ayanamsa,
    nodeType: req.nodeType,
    engineVersion,
    targetDateLocal,
  });

  return {
    name: req.name,
    gender: req.gender,
    date: req.date,
    time: req.time,
    country: req.country,
    place: req.place,
    birthLocalIso: `${req.date}T${req.time}:00`,
    birthUtcIso,
    latitude: coords.latitude,
    longitude: coords.longitude,
    timezone: coords.timezone,
    ayanamsa: req.ayanamsa,
    nodeType: req.nodeType,
    precision: req.precision,
    targetDateLocal,
    chartHash,
  };
}
