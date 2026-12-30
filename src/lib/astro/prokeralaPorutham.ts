import {
  NAKSHATRA_NAMES_EN,
  NAKSHATRA_NAMES_TA,
} from "@/lib/astro/panchangam";
import { formatRashi, type RashiKey } from "@/lib/astro/i18n";
import { buildPoruthamExplanation } from "@/lib/astro/poruthamExplain";
import { getServerEnv } from "@/lib/cloudflareEnv";

export const CANONICAL_PORUTHAM_NAMES = [
  "Dinam",
  "Ganam",
  "Mahendram",
  "Sthree Deergham",
  "Yoni",
  "Rasi",
  "Rasiyathipathi",
  "Vasyam",
  "Rajju",
  "Vedhai",
] as const;

export type CanonicalPoruthamName = (typeof CANONICAL_PORUTHAM_NAMES)[number];

export const PORUTHAM_LABELS_TA: Record<CanonicalPoruthamName, string> = {
  Dinam: "தினம்",
  Ganam: "கணம்",
  Mahendram: "மகேந்திரம்",
  "Sthree Deergham": "ஸ்திரீ தீர்க்கம்",
  Yoni: "யோனி",
  Rasi: "ராசி",
  Rasiyathipathi: "ராசி அதிபதி",
  Vasyam: "வசியம்",
  Rajju: "ரஜ்ஜு",
  Vedhai: "வேதை",
};

export interface PoruthamItemResult {
  name: CanonicalPoruthamName;
  nameTa: string;
  match: boolean;
  points: number | null;
  brideValue: string;
  groomValue: string;
  meaning: string;
  comparisonBasis: string;
  reason: string;
  guidance: string;
  isCritical: boolean;
}

export interface PoruthamWarning {
  kind: "Rajju" | "Vedhai";
  active: boolean;
  titleEn: string;
  titleTa: string;
  comparisonBasis: string;
  detail: string;
  guidance: string;
}

export interface NormalizedPoruthamResult {
  source: "verified-engine";
  language: "en" | "ta";
  score: number;
  maximumScore: number;
  matchedCount: number;
  messageType: string;
  messageDescription: string;
  matches: PoruthamItemResult[];
  rajjuWarning: PoruthamWarning;
  vedhaiWarning: PoruthamWarning;
}

// Handles both English and Tamil spellings returned by Prokerala `/v2/astrology/porutham?system=tamil`
// (including Prokerala's exact variants: "Veda Porutham", "Rasi Lord Porutham", "ரஜ்ஜி", "ராசியாதிபதி", "ஸ்ரீ தீர்க்க").
const NAME_PATTERNS: Array<{ canonical: CanonicalPoruthamName; regex: RegExp }> = [
  { canonical: "Dinam", regex: /dina|dinam|தின/i },
  { canonical: "Ganam", regex: /gana|ganam|கண/i },
  { canonical: "Mahendram", regex: /mahendra|mahendram|மகேந்திர/i },
  { canonical: "Sthree Deergham", regex: /sthree|stree|deergha|ஸ்திரீ|ஸ்ரீ\s*தீர்க்க|தீர்க்க/i },
  { canonical: "Yoni", regex: /yoni|யோனி/i },
  {
    canonical: "Rasiyathipathi",
    regex: /rasiyathipathi|rasyadhipati|rasi\s*lord|rasi.*adhipathi|rasya.*pati|ராசியாதிபதி|ராசி\s*அதிபதி/i,
  },
  { canonical: "Rasi", regex: /^rasi|^ராசி/i },
  { canonical: "Vasyam", regex: /vasya|vashya|vasyam|வசிய/i },
  { canonical: "Rajju", regex: /rajju|rajji|ரஜ்ஜு|ரஜ்ஜூ|ரஜ்ஜி/i },
  { canonical: "Vedhai", regex: /vedha|vedhai|\bveda\b|வேதை/i },
];

export function mapToCanonicalPoruthamName(
  rawName: string
): CanonicalPoruthamName | null {
  const cleaned = rawName.trim();
  for (const entry of NAME_PATTERNS) {
    if (entry.regex.test(cleaned)) {
      return entry.canonical;
    }
  }
  return null;
}

export function getNakshatraNumber0Based(nakshatraName: string): number {
  const clean = nakshatraName.replace(/\s+/g, "").toLowerCase();
  const idx = NAKSHATRA_NAMES_EN.findIndex(
    (n) => n.replace(/\s+/g, "").toLowerCase() === clean
  );
  return idx >= 0 ? idx : 0;
}

export function getNakshatraLabel(name: string, locale: "en" | "ta"): string {
  const idx = getNakshatraNumber0Based(name);
  return locale === "ta" ? NAKSHATRA_NAMES_TA[idx] : NAKSHATRA_NAMES_EN[idx];
}

export interface PersonStarProfile {
  rashi: RashiKey;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  birthUtcIso?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

interface ProkeralaPersonInfo {
  nakshatra?: {
    id?: number;
    name?: string;
    pada?: number;
    lord?: { name?: string; vedic_name?: string };
  };
  rasi?: {
    id?: number;
    name?: string;
    lord?: { name?: string; vedic_name?: string };
  };
}

function buildIsoWithZoneOffset(
  birthUtcIso: string,
  timeZone: string
): string {
  const date = new Date(birthUtcIso);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
      .formatToParts(date)
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, Number(p.value)])
  );
  const hour = parts.hour === 24 ? 0 : parts.hour;
  const localAsUtcMs = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    hour,
    parts.minute,
    parts.second
  );
  const offsetMinutes = Math.round((localAsUtcMs - date.getTime()) / 60000);
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const oh = String(Math.floor(abs / 60)).padStart(2, "0");
  const om = String(abs % 60).padStart(2, "0");
  const pad2 = (n: number) => String(n).padStart(2, "0");
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}T${pad2(hour)}:${pad2(parts.minute)}:${pad2(parts.second)}${sign}${oh}:${om}`;
}

export function normalizeProkeralaPoruthamResponse(
  raw: unknown,
  params: {
    locale: "en" | "ta";
    bride: PersonStarProfile;
    groom: PersonStarProfile;
  }
): NormalizedPoruthamResult {
  const root = raw as Record<string, unknown> | null;
  const data = (root?.data ?? root) as Record<string, unknown> | undefined;
  const rawMatches = Array.isArray(data?.matches)
    ? (data.matches as Array<Record<string, unknown>>)
    : Array.isArray(
          (data?.matching as Record<string, unknown> | undefined)?.poruthams
        )
      ? ((data!.matching as Record<string, unknown>).poruthams as Array<
          Record<string, unknown>
        >)
      : null;

  if (!rawMatches || rawMatches.length === 0) {
    throw new Error("Unexpected response shape from matching service.");
  }

  const girlInfo = data?.girl_info as ProkeralaPersonInfo | undefined;
  const boyInfo = data?.boy_info as ProkeralaPersonInfo | undefined;

  const brideStar =
    girlInfo?.nakshatra?.name
      ? `${girlInfo.nakshatra.name} P${girlInfo.nakshatra.pada ?? params.bride.pada}`
      : `${getNakshatraLabel(params.bride.nakshatra, params.locale)} P${params.bride.pada}`;
  const groomStar =
    boyInfo?.nakshatra?.name
      ? `${boyInfo.nakshatra.name} P${boyInfo.nakshatra.pada ?? params.groom.pada}`
      : `${getNakshatraLabel(params.groom.nakshatra, params.locale)} P${params.groom.pada}`;

  const brideRasi =
    girlInfo?.rasi?.name ?? formatRashi(params.bride.rashi, params.locale);
  const groomRasi =
    boyInfo?.rasi?.name ?? formatRashi(params.groom.rashi, params.locale);

  const brideLord =
    girlInfo?.rasi?.lord?.vedic_name ?? girlInfo?.rasi?.lord?.name ?? brideRasi;
  const groomLord =
    boyInfo?.rasi?.lord?.vedic_name ?? boyInfo?.rasi?.lord?.name ?? groomRasi;

  const byCanonical = new Map<CanonicalPoruthamName, PoruthamItemResult>();

  for (const row of rawMatches) {
    const rawName = String(row.name ?? row.id ?? "");
    const canonical = mapToCanonicalPoruthamName(rawName);
    if (!canonical) continue;

    const matchBool =
      typeof row.has_porutham === "boolean"
        ? row.has_porutham
        : typeof row.status === "boolean"
          ? row.status
          : typeof row.match === "boolean"
            ? row.match
            : Boolean(row.has_porutham);

    const points =
      typeof row.points === "number" ? row.points : null;

    const rawDescription =
      typeof row.description === "string"
        ? row.description.trim()
        : typeof row.message === "string"
          ? row.message.trim()
          : "";

    // Strip any accidental third-party provider name from upstream descriptions
    const cleanUpstreamDesc = rawDescription
      .replace(/prokerala(\s+api)?/gi, "")
      .trim();

    const explanation = buildPoruthamExplanation({
      name: canonical,
      match: matchBool,
      locale: params.locale,
      bride: params.bride,
      groom: params.groom,
    });

    const brideValue =
      typeof row.girl_koot === "string" && row.girl_koot.trim()
        ? row.girl_koot.trim()
        : canonical === "Rasi"
          ? brideRasi
          : canonical === "Rasiyathipathi"
            ? `${brideRasi} (${brideLord})`
            : brideStar;

    const groomValue =
      typeof row.boy_koot === "string" && row.boy_koot.trim()
        ? row.boy_koot.trim()
        : canonical === "Rasi"
          ? groomRasi
          : canonical === "Rasiyathipathi"
            ? `${groomRasi} (${groomLord})`
            : groomStar;

    byCanonical.set(canonical, {
      name: canonical,
      nameTa: PORUTHAM_LABELS_TA[canonical],
      match: matchBool,
      points,
      brideValue,
      groomValue,
      meaning: explanation.meaning,
      comparisonBasis: explanation.comparisonBasis,
      reason: cleanUpstreamDesc
        ? `${cleanUpstreamDesc} ${explanation.reason}`
        : explanation.reason,
      guidance: explanation.guidance,
      isCritical: canonical === "Rajju" || canonical === "Vedhai",
    });
  }

  // Never invent missing porutham results
  const missing = CANONICAL_PORUTHAM_NAMES.filter((n) => !byCanonical.has(n));
  if (missing.length > 0) {
    throw new Error(
      `Matching service response missing porutham items: ${missing.join(", ")}`
    );
  }

  const orderedMatches = CANONICAL_PORUTHAM_NAMES.map(
    (n) => byCanonical.get(n)!
  );
  const matchedCount = orderedMatches.filter((m) => m.match).length;

  const maximumScore =
    typeof data?.maximum_points === "number"
      ? data.maximum_points
      : typeof (data?.matching as Record<string, unknown> | undefined)
            ?.total_porutham === "number"
        ? Number((data!.matching as Record<string, unknown>).total_porutham)
        : 10;

  const obtainedScore =
    typeof data?.total_points === "number"
      ? data.total_points
      : typeof data?.obtained_points === "number"
        ? data.obtained_points
        : typeof (data?.matching as Record<string, unknown> | undefined)
              ?.matched_porutham === "number"
          ? Number(
              (data!.matching as Record<string, unknown>).matched_porutham
            )
          : matchedCount;

  const msgObj = data?.message as Record<string, unknown> | undefined;
  const messageType = String(
    msgObj?.type ?? (obtainedScore >= 6 ? "good" : "caution")
  );
  const messageDescription = String(
    msgObj?.description ??
      (params.locale === "ta"
        ? `${maximumScore}-இல் ${obtainedScore} புள்ளிகள் (${matchedCount}/10 பொருந்தும்).`
        : `${obtainedScore} / ${maximumScore} points (${matchedCount}/10 matched).`)
  ).trim();

  const rajju = byCanonical.get("Rajju")!;
  const vedhai = byCanonical.get("Vedhai")!;

  return {
    source: "verified-engine",
    language: params.locale,
    score: obtainedScore,
    maximumScore,
    matchedCount,
    messageType,
    messageDescription,
    matches: orderedMatches,
    rajjuWarning: {
      kind: "Rajju",
      active: !rajju.match,
      titleEn: rajju.match
        ? "Rajju Porutham: Matched"
        : "Rajju Warning: No Match",
      titleTa: rajju.match
        ? "ரஜ்ஜு பொருத்தம்: பொருந்தும்"
        : "ரஜ்ஜு எச்சரிக்கை: பொருந்தவில்லை",
      comparisonBasis: rajju.comparisonBasis,
      detail: rajju.reason,
      guidance: rajju.guidance,
    },
    vedhaiWarning: {
      kind: "Vedhai",
      active: !vedhai.match,
      titleEn: vedhai.match
        ? "Vedhai Porutham: Matched"
        : "Vedhai Warning: No Match",
      titleTa: vedhai.match
        ? "வேதை பொருத்தம்: பொருந்தும்"
        : "வேதை எச்சரிக்கை: பொருந்தவில்லை",
      comparisonBasis: vedhai.comparisonBasis,
      detail: vedhai.reason,
      guidance: vedhai.guidance,
    },
  };
}

let cachedToken: { token: string; expiresAtMs: number } | null = null;

async function getProkeralaAccessToken(): Promise<string> {
  const clientId = getServerEnv("PROKERALA_CLIENT_ID");
  const clientSecret = getServerEnv("PROKERALA_CLIENT_SECRET");

  if (!clientId || !clientSecret) {
    throw new Error("MATCHING_CREDENTIALS_MISSING");
  }

  if (cachedToken && Date.now() < cachedToken.expiresAtMs - 60_000) {
    return cachedToken.token;
  }

  const tokenRes = await fetch("https://api.prokerala.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!tokenRes.ok) {
    throw new Error(`Matching authentication failed (HTTP ${tokenRes.status})`);
  }

  const data = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) {
    throw new Error("Matching authentication response missing token");
  }

  cachedToken = {
    token: data.access_token,
    expiresAtMs: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.token;
}

export async function fetchProkeralaPorutham(params: {
  bride: PersonStarProfile;
  groom: PersonStarProfile;
  locale: "en" | "ta";
  ayanamsa?: 1 | 3 | 5;
}): Promise<NormalizedPoruthamResult> {
  const baseEndpoint =
    getServerEnv("PROKERALA_PORUTHAM_URL") ??
    "https://api.prokerala.com/v2/astrology/porutham";

  const token = await getProkeralaAccessToken();
  const url = new URL(baseEndpoint);

  const hasBirthDetails =
    params.bride.birthUtcIso &&
    params.bride.timezone &&
    typeof params.bride.latitude === "number" &&
    typeof params.bride.longitude === "number" &&
    params.groom.birthUtcIso &&
    params.groom.timezone &&
    typeof params.groom.latitude === "number" &&
    typeof params.groom.longitude === "number";

  if (hasBirthDetails && baseEndpoint.endsWith("/porutham")) {
    url.searchParams.set("system", "tamil");
    url.searchParams.set(
      "girl_dob",
      buildIsoWithZoneOffset(params.bride.birthUtcIso!, params.bride.timezone!)
    );
    url.searchParams.set(
      "girl_coordinates",
      `${params.bride.latitude!.toFixed(4)},${params.bride.longitude!.toFixed(4)}`
    );
    url.searchParams.set(
      "boy_dob",
      buildIsoWithZoneOffset(params.groom.birthUtcIso!, params.groom.timezone!)
    );
    url.searchParams.set(
      "boy_coordinates",
      `${params.groom.latitude!.toFixed(4)},${params.groom.longitude!.toFixed(4)}`
    );
    url.searchParams.set("ayanamsa", String(params.ayanamsa ?? 1));
    url.searchParams.set("la", params.locale);
  } else {
    // Fallback for custom `thirumana-porutham` URL overrides (uses 0-based star index)
    url.searchParams.set(
      "girl_nakshatra",
      String(getNakshatraNumber0Based(params.bride.nakshatra))
    );
    url.searchParams.set("girl_nakshatra_pada", String(params.bride.pada));
    url.searchParams.set(
      "boy_nakshatra",
      String(getNakshatraNumber0Based(params.groom.nakshatra))
    );
    url.searchParams.set("boy_nakshatra_pada", String(params.groom.pada));
    url.searchParams.set("la", params.locale);
  }

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`Matching service error (HTTP ${res.status})`);
  }

  const json = await res.json();
  return normalizeProkeralaPoruthamResponse(json, {
    locale: params.locale,
    bride: params.bride,
    groom: params.groom,
  });
}
