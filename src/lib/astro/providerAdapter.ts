import type { AstroLocale } from "@/lib/astro/locale";
import type { ResolvedBirthInput } from "@/lib/astro/normalizeInput";
import { normalizeProviderChart } from "@/lib/astro/normalizeProviderChart";
import type { ChartPayload, GrahaKey } from "@/lib/astro/types";
import { computeVedicChart } from "@/lib/astro/vedicEngine";

const REQUIRED_GRAHAS: GrahaKey[] = [
  "sun",
  "moon",
  "mars",
  "mercury",
  "jupiter",
  "venus",
  "saturn",
  "rahu",
  "ketu",
];

export interface AstroProvider {
  readonly name: string;
  readonly engineVersion: string;
  fetchChart(input: ResolvedBirthInput, locale: AstroLocale): Promise<ChartPayload>;
}

export function validateChartPayload(payload: ChartPayload): void {
  const present = new Set(payload.planets.map((p) => p.graha));
  for (const g of REQUIRED_GRAHAS) {
    if (!present.has(g)) {
      throw new Error(`Provider missing required graha: ${g}`);
    }
  }
  for (const p of payload.planets) {
    if (p.house < 1 || p.house > 12) {
      throw new Error(`Invalid house ${p.house} for ${p.graha}`);
    }
    if (p.pada < 1 || p.pada > 4) {
      throw new Error(`Invalid pada ${p.pada} for ${p.graha}`);
    }
  }
}

export function createAstroProvider(engineVersion: string): AstroProvider {
  const endpoint = process.env.ASTRO_API_URL;
  const apiKey = process.env.ASTRO_API_KEY;
  const providerName = process.env.ASTRO_PROVIDER_NAME ?? "custom-rest";

  if (endpoint && apiKey) {
    return {
      name: providerName,
      engineVersion,
      async fetchChart(input, locale): Promise<ChartPayload> {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              datetime_utc: input.birthUtcIso,
              latitude: input.latitude,
              longitude: input.longitude,
              timezone: input.timezone,
              ayanamsa: input.ayanamsa,
              node_type: input.nodeType,
            }),
            signal: controller.signal,
          });
          if (!res.ok) {
            throw new Error(`Astro provider HTTP ${res.status}`);
          }
          const raw = await res.json();
          const payload = normalizeProviderChart(raw, {
            provider: providerName,
            engineVersion,
            ayanamsa: input.ayanamsa,
            nodeType: input.nodeType,
            timezone: input.timezone,
            timePrecision: input.precision,
            locale,
          });
          validateChartPayload(payload);
          return payload;
        } finally {
          clearTimeout(timeout);
        }
      },
    };
  }

  return {
    name: "Built-in JPL/Swiss Sidereal Engine",
    engineVersion,
    async fetchChart(input, locale): Promise<ChartPayload> {
      const payload = computeVedicChart(input, locale, engineVersion);
      validateChartPayload(payload);
      return payload;
    },
  };
}
