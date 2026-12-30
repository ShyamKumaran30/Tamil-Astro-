import {
  GRAHA_LABELS,
  RASHI_LABELS,
  RASHI_ORDER,
  type RashiKey,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type {
  ChartPayload,
  GrahaKey,
  MuhurtaWindow,
  PlanetPosition,
} from "@/lib/astro/types";

const RASHI_ALIAS_TO_KEY: Record<string, RashiKey> = {
  mesha: "Mesha",
  aries: "Mesha",
  vrishabha: "Vrishabha",
  taurus: "Vrishabha",
  mithuna: "Mithuna",
  gemini: "Mithuna",
  karka: "Karka",
  cancer: "Karka",
  simha: "Simha",
  leo: "Simha",
  kanya: "Kanya",
  virgo: "Kanya",
  tula: "Tula",
  libra: "Tula",
  vrishchika: "Vrishchika",
  scorpio: "Vrishchika",
  dhanus: "Dhanus",
  sagittarius: "Dhanus",
  makara: "Makara",
  capricorn: "Makara",
  kumbha: "Kumbha",
  aquarius: "Kumbha",
  meena: "Meena",
  pisces: "Meena",
  "மேஷம்": "Mesha",
  "ரிஷபம்": "Vrishabha",
  "மிதுனம்": "Mithuna",
  "கடகம்": "Karka",
  "சிம்மம்": "Simha",
  "கன்னி": "Kanya",
  "துலாம்": "Tula",
  "விருச்சிகம்": "Vrishchika",
  "தனுசு": "Dhanus",
  "மகரம்": "Makara",
  "கும்பம்": "Kumbha",
  "மீனம்": "Meena",
};

const GRAHA_ALIAS_TO_KEY: Record<string, GrahaKey> = {
  sun: "sun",
  surya: "sun",
  "சூரியன்": "sun",
  moon: "moon",
  chandra: "moon",
  chandhran: "moon",
  "சந்திரன்": "moon",
  mars: "mars",
  mangala: "mars",
  sevvai: "mars",
  "செவ்வாய்": "mars",
  mercury: "mercury",
  budha: "mercury",
  bhuthan: "mercury",
  "புதன்": "mercury",
  jupiter: "jupiter",
  guru: "jupiter",
  "குரு": "jupiter",
  venus: "venus",
  shukra: "venus",
  sukran: "venus",
  "சுக்கிரன்": "venus",
  saturn: "saturn",
  shani: "saturn",
  "சனி": "saturn",
  rahu: "rahu",
  raghu: "rahu",
  "ராகு": "rahu",
  ketu: "ketu",
  kethu: "ketu",
  "கேது": "ketu",
};

const RASHI_LORDS: Record<RashiKey, GrahaKey> = {
  Mesha: "mars",
  Vrishabha: "venus",
  Mithuna: "mercury",
  Karka: "moon",
  Simha: "sun",
  Kanya: "mercury",
  Tula: "venus",
  Vrishchika: "mars",
  Dhanus: "jupiter",
  Makara: "saturn",
  Kumbha: "saturn",
  Meena: "jupiter",
};

export function normalizeRashi(raw: unknown): RashiKey {
  if (typeof raw !== "string") {
    throw new Error(`Invalid rashi value: ${String(raw)}`);
  }
  const cleaned = raw.split("(")[0].trim().toLowerCase();
  const mapped = RASHI_ALIAS_TO_KEY[cleaned] ?? RASHI_ALIAS_TO_KEY[raw.trim()];
  if (!mapped) {
    if (raw in RASHI_LABELS) return raw as RashiKey;
    throw new Error(`Unrecognized rashi name: ${raw}`);
  }
  return mapped;
}

export function normalizeGraha(raw: unknown): GrahaKey {
  if (typeof raw !== "string") {
    throw new Error(`Invalid graha value: ${String(raw)}`);
  }
  const cleaned = raw.trim().toLowerCase();
  const mapped = GRAHA_ALIAS_TO_KEY[cleaned] ?? GRAHA_ALIAS_TO_KEY[raw.trim()];
  if (!mapped) {
    throw new Error(`Unrecognized graha name: ${raw}`);
  }
  return mapped;
}

function clampPada(value: unknown): 1 | 2 | 3 | 4 {
  const n = Number(value);
  if (n === 1 || n === 2 || n === 3 || n === 4) return n;
  throw new Error(`Invalid nakshatra pada: ${String(value)}`);
}

function computeWholeSignHouse(lagna: RashiKey, rashi: RashiKey): number {
  const lagnaIdx = RASHI_ORDER.indexOf(lagna);
  const rashiIdx = RASHI_ORDER.indexOf(rashi);
  return ((rashiIdx - lagnaIdx + 12) % 12) + 1;
}

function computeSadeSatiFromTransit(
  natalMoon: RashiKey,
  transitSaturn: RashiKey
): "none" | "rising" | "peak" | "setting" {
  const moonIdx = RASHI_ORDER.indexOf(natalMoon);
  const satIdx = RASHI_ORDER.indexOf(transitSaturn);
  const houseFromMoon = ((satIdx - moonIdx + 12) % 12) + 1;
  if (houseFromMoon === 12) return "rising";
  if (houseFromMoon === 1) return "peak";
  if (houseFromMoon === 2) return "setting";
  return "none";
}

export interface NormalizeProviderOptions {
  provider: string;
  engineVersion: string;
  ayanamsa: "lahiri" | "raman" | "kp";
  nodeType: "true" | "mean";
  timezone: string;
  timePrecision: "exact" | "approximate" | "unknown";
  locale?: AstroLocale;
}

export function normalizeProviderChart(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw: Record<string, any>,
  opts: NormalizeProviderOptions
): ChartPayload {
  const locale: AstroLocale = opts.locale ?? "en";

  const lagnaRashi = normalizeRashi(
    raw?.core?.lagna?.rashi ?? raw?.lagna?.rashi ?? raw?.ascendant
  );
  const rashiName = normalizeRashi(
    raw?.core?.rashi?.name ?? raw?.rashi?.name ?? raw?.moon_sign
  );
  const nakshatraName = String(
    raw?.core?.nakshatra?.name ?? raw?.nakshatra?.name ?? "Shatabhisha"
  ).trim();
  const nakshatraPada = clampPada(
    raw?.core?.nakshatra?.pada ?? raw?.nakshatra?.pada ?? 1
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawPlanets: any[] = Array.isArray(raw?.planets) ? raw.planets : [];
  const planets: PlanetPosition[] = rawPlanets.map((p) => {
    const graha = normalizeGraha(p.graha ?? p.name ?? p.id);
    const rashi = normalizeRashi(p.rashi ?? p.sign);
    const degree = Number(p.degreeInSign ?? p.degree ?? p.normDegree ?? 0);
    if (!Number.isFinite(degree) || degree < 0 || degree >= 30) {
      throw new Error(`Out-of-range degree ${degree} for ${graha}`);
    }

    const house =
      typeof p.house === "number" && p.house >= 1 && p.house <= 12
        ? p.house
        : computeWholeSignHouse(lagnaRashi, rashi);

    const sidLon =
      Number(p.siderealLongitude) ||
      RASHI_ORDER.indexOf(rashi) * 30 + degree;
    return {
      graha,
      displayName: GRAHA_LABELS[graha][locale],
      rashi,
      navamshaRashi: RASHI_ORDER[Math.floor((sidLon % 360) / (30 / 9)) % 12],
      house,
      degreeInSign: degree,
      siderealLongitude: sidLon,
      nakshatra: String(p.nakshatra ?? nakshatraName).trim(),
      pada: clampPada(p.pada ?? 1),
      isRetrograde: Boolean(p.isRetrograde ?? p.is_retrograde ?? false),
      isCombust: Boolean(p.isCombust ?? p.is_combust ?? false),
      dignity: p.dignity ?? "unknown",
    };
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transitRaw: any[] = Array.isArray(raw?.transits?.positions)
    ? raw.transits.positions
    : [];
  const transitPositions: PlanetPosition[] = transitRaw.map((p) => {
    const graha = normalizeGraha(p.graha ?? p.name ?? p.id);
    const rashi = normalizeRashi(p.rashi ?? p.sign);
    const degree = Number(p.degreeInSign ?? p.degree ?? 0);
    const sidLon =
      Number(p.siderealLongitude) ||
      RASHI_ORDER.indexOf(rashi) * 30 + (Number.isFinite(degree) ? degree : 0);
    return {
      graha,
      displayName: GRAHA_LABELS[graha][locale],
      rashi,
      navamshaRashi: RASHI_ORDER[Math.floor((sidLon % 360) / (30 / 9)) % 12],
      house: computeWholeSignHouse(lagnaRashi, rashi),
      degreeInSign: Number.isFinite(degree) ? degree : 0,
      siderealLongitude: sidLon,
      nakshatra: String(p.nakshatra ?? "Unknown").trim(),
      pada: clampPada(p.pada ?? 1),
      isRetrograde: Boolean(p.isRetrograde ?? p.is_retrograde ?? false),
      isCombust: Boolean(p.isCombust ?? p.is_combust ?? false),
      dignity: p.dignity ?? "unknown",
    };
  });

  const transitSaturn = transitPositions.find((p) => p.graha === "saturn");
  const computedSadeSati = transitSaturn
    ? computeSadeSatiFromTransit(rashiName, transitSaturn.rashi)
    : "unknown";

  const sunPlanet = planets.find((p) => p.graha === "sun");
  const windows: MuhurtaWindow[] = Array.isArray(raw?.panchang?.windows)
    ? raw.panchang.windows
    : [];

  return {
    meta: {
      provider: opts.provider,
      engineVersion: opts.engineVersion,
      ayanamsa: opts.ayanamsa,
      ayanamsaDegrees: Number(raw?.meta?.ayanamsaDegrees ?? 23.85),
      nodeType: opts.nodeType,
      timezone: opts.timezone,
      timePrecision: opts.timePrecision,
      computedAtUtc: new Date().toISOString(),
    },
    core: {
      lagna: {
        rashi: lagnaRashi,
        navamshaRashi:
          RASHI_ORDER[
            Math.floor(
              ((Number(raw?.core?.lagna?.siderealLongitude) ||
                RASHI_ORDER.indexOf(lagnaRashi) * 30) %
                360) /
                (30 / 9)
            ) % 12
          ],
        degreeInSign: Number(raw?.core?.lagna?.degreeInSign ?? raw?.lagna?.degree ?? 0),
        siderealLongitude:
          Number(raw?.core?.lagna?.siderealLongitude) ||
          RASHI_ORDER.indexOf(lagnaRashi) * 30,
        nakshatra: String(raw?.core?.lagna?.nakshatra ?? nakshatraName),
        pada: clampPada(raw?.core?.lagna?.pada ?? 1),
        lord: RASHI_LORDS[lagnaRashi],
      },
      rashi: {
        name: rashiName,
        degreeInSign: Number(raw?.core?.rashi?.degreeInSign ?? raw?.rashi?.degree ?? 0),
        lord: RASHI_LORDS[rashiName],
      },
      suryaRashi: {
        name: sunPlanet?.rashi ?? lagnaRashi,
        nakshatra: sunPlanet?.nakshatra ?? nakshatraName,
        pada: sunPlanet?.pada ?? 1,
      },
      nakshatra: {
        name: nakshatraName,
        pada: nakshatraPada,
        lord: normalizeGraha(raw?.core?.nakshatra?.lord ?? "rahu"),
      },
      janmaDasha: normalizeGraha(raw?.core?.janmaDasha ?? "rahu"),
    },
    planets,
    dashas: Array.isArray(raw?.dashas) ? raw.dashas : [],
    transits: {
      dateLocal: String(raw?.transits?.dateLocal ?? "2026-12-26"),
      sadeSatiStatus: computedSadeSati,
      positions: transitPositions,
    },
    panchang: {
      dateLocal: String(raw?.panchang?.dateLocal ?? "2026-12-26"),
      varaEn: String(raw?.panchang?.varaEn ?? "Saturday"),
      varaTa: String(raw?.panchang?.varaTa ?? "சனிக்கிழமை"),
      sunriseLocal: String(raw?.panchang?.sunriseLocal ?? "06:35"),
      sunsetLocal: String(raw?.panchang?.sunsetLocal ?? "18:02"),
      tithi: String(raw?.panchang?.tithi ?? "Unknown"),
      tithiTa: String(raw?.panchang?.tithiTa ?? "தெரியவில்லை"),
      yoga: String(raw?.panchang?.yoga ?? "Unknown"),
      yogaTa: String(raw?.panchang?.yogaTa ?? "தெரியவில்லை"),
      karana: String(raw?.panchang?.karana ?? "Unknown"),
      karanaTa: String(raw?.panchang?.karanaTa ?? "தெரியவில்லை"),
      auspiciousnessScore: Number(raw?.panchang?.auspiciousnessScore ?? 78),
      windows,
    },
    flags: {
      manglik: raw?.flags?.manglik,
      kaalSarpa: raw?.flags?.kaalSarpa,
      notes: Array.isArray(raw?.flags?.notes) ? raw.flags.notes : [],
      notesTa: Array.isArray(raw?.flags?.notesTa) ? raw.flags.notesTa : [],
    },
  };
}
